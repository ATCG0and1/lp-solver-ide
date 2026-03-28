


这是一个**极具专业水准的技术决策**。

放弃“隐式推导”，转向**“显式声明的现代代数 AML (Algebraic Modeling Language)”**，是打造真正工业级/学术级 IDE 的必经之路。无论是 AMPL、GAMS 还是后来的 OPL、JuMP，全部采用这种结构。

你提出的 **方案 A** 不仅优雅，而且从编译原理的角度来看，**这是唯一能在前端低成本实现 VSCode 级别实时诊断（Linter、补全、跳转）的路线**。显式声明带来了确定的“符号表（Symbol Table）”，这是所有 IDE 高级特性的基石。

作为架构顾问，我完全赞同你的规划，并为你制定详细的**“前端轻量级现代 LP 编译器与 IDE 引擎实现方案”**。

---

### 架构蓝图：从文本到矩阵的“五阶段流水线”

要让新语法完美对接你已有的 `SimplexSolver`（它只认识展开后的二维矩阵），并在 Monaco 中提供实时诊断，我们需要在中间插入一个标准的“前端编译流水线”：

`文本 (Monaco) -> 1. Lexer (词法) -> 2. Parser (语法) -> 3. Semantic Analyzer (语义/符号表) -> [实时诊断反馈给 IDE] -> 4. Instantiator (展开器) -> 5. 矩阵 (已有的 Solver)`

---

### 第一步：冻结核心语法骨架与 AST（抽象语法树）设计

为了实现“部分输入也能解析”，AST 的设计必须允许节点缺失或带有 `Error` 标记。

**1. 核心 AST 接口定义 (TypeScript)**

```typescript
// src/domain/compiler/ast.ts
export type ASTNode = ModelDecl | TableDecl | SetDecl | ParamDecl | VarDecl | ObjectiveDecl | ConstraintDecl;

export interface Program {
  modelName?: string;
  statements: ASTNode[];
  errors: SyntaxError[]; // 存储解析过程中的非致命错误
}

// 变量声明： var x[Products] >= 0
export interface VarDecl {
  type: 'VarDecl';
  name: string;
  indexSet?: string; // e.g., 'Products'
  lowerBound?: number;
  // ... 
}

// 目标函数： maximize objective: sum(p in Products) profit[p] * x[p]
export interface ObjectiveDecl {
  type: 'ObjectiveDecl';
  sense: 'maximize' | 'minimize';
  name: string;
  expression: Expr; 
}

// 表达式树 (极度重要，用于支持 sum 操作)
export type Expr = BinaryExpr | Term | SumExpr | ...;
export interface SumExpr {
  type: 'SumExpr';
  iterator: string;   // 'p'
  indexSet: string;   // 'Products'
  body: Expr;         // profit[p] * x[p]
}
```

---

### 第二步：实现“容错型” Parser (Error-Tolerant Parser)

为了不引入庞大的编译库，推荐手写一个**带“恐慌恢复（Panic-Mode Recovery）”的递归下降解析器 (Recursive Descent Parser)**。

*   **核心理念**：当遇到语法错误（例如少写了冒号），不要 `throw Error` 终止解析。而是记录错误，跳过当前有问题的标记（Token），直到遇到下一个**同步词（Sync Token，如 `set`, `param`, `var`, `subject to`）**，然后继续解析下一个语句。

**实现骨架示例：**

```typescript
// src/domain/compiler/parser.ts
export class LpParser {
  private tokens: Token[];
  private current = 0;
  private errors: Diagnostic[] =[];

  public parse(): Program {
    const statements =[];
    while (!this.isAtEnd()) {
      try {
        statements.push(this.declaration());
      } catch (error) {
        // 捕获到当前语句的错误，记录下来
        this.errors.push(error);
        // 执行恐慌恢复，跳到下一个顶级声明
        this.synchronize(); 
      }
    }
    return { statements, errors: this.errors };
  }

  private synchronize() {
    this.advance();
    while (!this.isAtEnd()) {
      // 如果遇到了新的顶级关键字，停止跳过，恢复解析
      switch (this.peek().type) {
        case 'TABLE': case 'SET': case 'PARAM': case 'VAR': case 'SUBJECT_TO':
          return;
      }
      this.advance();
    }
  }
}
```

---

### 第三步：接入实时 Diagnostics (语义检查与 Monaco 整合)

这是打造 IDE 质感的灵魂。在生成 AST 后，我们需要进行一次**语义遍历（Semantic Pass）**，建立符号表（Symbol Table）。

**1. 建立符号表引擎**
```typescript
// src/domain/compiler/semantic.ts
export class SemanticAnalyzer {
  private symbolTable = new Map<string, 'set' | 'param' | 'var'>();
  private diagnostics: Diagnostic[] =[];

  public analyze(program: Program) {
    // 1. 收集声明阶段 (First Pass)
    for (const stmt of program.statements) {
      if (stmt.type === 'VarDecl') {
        if (this.symbolTable.has(stmt.name)) {
          this.addError(stmt.line, `重复声明：变量 '${stmt.name}' 已存在`);
        } else {
          this.symbolTable.set(stmt.name, 'var');
          // 检查索引集是否存在
          if (stmt.indexSet && this.symbolTable.get(stmt.indexSet) !== 'set') {
             this.addError(stmt.line, `未定义的集合：'${stmt.indexSet}'`);
          }
        }
      }
      // 同理处理 param, set...
    }

    // 2. 检查表达式阶段 (Second Pass)
    // 遍历 constraints 和 objective，检查使用的变量/参数是否已声明
  }
}
```

**2. 与 Monaco 的防抖实时联调**
在 `EditorPane.tsx` 中，利用 Monaco 的 `onDidChangeModelContent` 配合 `debounce` (例如 300ms)。

```typescript
// src/features/editor/useLinter.ts
import * as monaco from 'monaco-editor';
import { debounce } from 'lodash';

export const useLinter = (editorInstance) => {
  useEffect(() => {
    if (!editorInstance) return;

    const lint = debounce(() => {
      const code = editorInstance.getValue();
      const tokens = Lexer.tokenize(code); // 词法检查
      const parser = new LpParser(tokens);
      const program = parser.parse();      // 语法检查
      
      const semantic = new SemanticAnalyzer();
      semantic.analyze(program);           // 语义检查

      // 汇总三阶段的所有错误
      const allErrors =[...tokens.errors, ...program.errors, ...semantic.diagnostics];

      // 映射到 Monaco 的 Marker 格式，渲染红色波浪线
      const markers = allErrors.map(err => ({
        severity: monaco.MarkerSeverity.Error,
        message: err.message,
        startLineNumber: err.line,
        startColumn: err.startCol,
        endLineNumber: err.line,
        endColumn: err.endCol,
      }));

      const model = editorInstance.getModel();
      monaco.editor.setModelMarkers(model, 'lp-dsl', markers);
    }, 300);

    editorInstance.onDidChangeModelContent(lint);
    return () => lint.cancel();
  }, [editorInstance]);
};
```

---

### 第四步：模型实例化器 (Instantiator) —— 对接已有求解器

这是新架构最神奇的地方。你的 `SimplexSolver` 需要扁平的 `x1, x2, x3` 和矩阵，而 DSL 里写的是 `sum(p in Products) profit[p] * x[p]`。

**实例化器的工作原理：**
1. **真实读取数据**：点击“Run”时，利用 Tauri 的 `fs` API，根据 `import "products.csv"` 真实读取本地 CSV 文件。
2. **填充符号表**：
   * `Products` 集合变为 `['A', 'B', 'C']`
   * `profit` 字典变为 `{ A: 10, B: 20, C: 15 }`
3. **变量展平 (Flattening)**：
   声明 `var x[Products]`，实例化器自动在内存中创建真实变量：`x_A`, `x_B`, `x_C`，并为它们分配内部矩阵索引 `0, 1, 2`。
4. **表达式展开 (Unrolling)**：
   遇到 `sum(p in Products) profit[p] * x[p]`：
   由于 `Products` 是 `['A', 'B', 'C']`，展开为：
   `profit['A'] * x_A + profit['B'] * x_B + profit['C'] * x_C`
   替换为常数：
   `10 * x_A + 20 * x_B + 15 * x_C`
5. **生成 InternalLPModel**：将这些常数填充到你已有的 `A`, `b`, `c` 矩阵数组中，丢给现成的 `SimplexSolver`。

---

### 建议落地顺序与 MVP（最小可行性产品）策略

为了防止一口吃成胖子导致项目停滞，建议严格按照以下步骤推进：

**Sprint 1: 内存中的现代 DSL（先不碰 CSV）**
不要一上来就搞 Tauri 异步读取 CSV。第一步先支持内联数据：
```text
set Products = [A, B, C]
param profit[Products] =[10, 20, 15]
var x[Products] >= 0
```
把 Lexer -> Parser -> Semantic -> Instantiator 这个链条跑通，确保能在编辑器里看到红波浪线，且能输出正确的矩阵。

**Sprint 2: IDE 高级特性支持（极其加分项）**
既然符号表（Symbol Table）已经有了，你可以非常容易地实现：
*   **Hover (悬停)**：当鼠标悬停在 `profit[p]` 的 `profit` 上时，Monaco 弹窗提示：`parameter profit: indexed by Products`。
*   **Auto-complete (补全)**：输入 `su`，补全为 `sum( in )`；在 `