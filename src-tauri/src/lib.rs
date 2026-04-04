pub mod highs_bridge;
mod highs_mapper;
mod highs_solver;
pub mod highs_types;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_persisted_scope::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![highs_bridge::solve_with_highs])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
