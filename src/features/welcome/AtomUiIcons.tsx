import type { SVGProps } from 'react';

type AtomIconProps = SVGProps<SVGSVGElement>;

function AtomIconBase({
  children,
  viewBox = '0 0 24 24',
  ...props
}: AtomIconProps & { viewBox?: string }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {children}
    </svg>
  );
}

// Icon shapes adapted from AtomMaterialUI/a-file-icon-idea (MIT).
export function AtomPlusIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M17 13h-4v4h-2v-4H7v-2h4V7h2v4h4m2-8H5c-1.11 0-2 .89-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomFolderOpenIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M20 18H4V8h16m0-2h-8l-2-2H4c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomTestsIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props} viewBox="0 0 512 512">
      <path
        d="M33.914 413.612h149.55v27.595H27.494c-26.348 0-34.136-13.194-21.729-34.31L137.91 187.753V61.975h-26.075c-19.504 0-19.504-27.595 0-27.595h189.93c19.505 0 19.505 27.595 0 27.595H275.69v132.828h-27.963V61.975h-81.854v132.828zm135.6-169.187L84.692 386.574h70.601l104.375-112.907-15.582-29.242zm145.996 9.783L209.5 367.506l106.01 110.286 33.538-33.538-80.65-76.748 80.65-79.76zm56.943 33.537 80.65 79.76-80.65 76.75 33.538 33.537L512 367.506 405.99 254.208z"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomDiagramIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M9 2v6h2v3H5c-1.11 0-2 .89-2 2v3H1v6h6v-6H5v-3h6v3H9v6h6v-6h-2v-3h6v3h-2v6h6v-6h-2v-3c0-1.11-.89-2-2-2h-6V8h2V2z"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomPsiIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M21 16.5c0 .38-.21.71-.53.88l-7.9 4.44c-.16.12-.36.18-.57.18s-.41-.06-.57-.18l-7.9-4.44A.99.99 0 0 1 3 16.5v-9c0-.38.21-.71.53-.88l7.9-4.44c.16-.12.36-.18.57-.18s.41.06.57.18l7.9 4.44c.32.17.53.5.53.88zM12 4.15 6.04 7.5 12 10.85l5.96-3.35z"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomAccentColorIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M22 22H10v-2h12zM2 22v-2h7v2zm16-4v-8h4v8zm0-15h4v6h-4zM2 18V3h14v15zm7-3.44a3 3 0 0 0 3-3c0-2-3-5.37-3-5.37s-3 3.37-3 5.37a3 3 0 0 0 3 3"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}

export function AtomFileIcon(props: AtomIconProps) {
  return (
    <AtomIconBase {...props}>
      <path
        d="M13 9V3.5L18.5 9M6 2c-1.11 0-2 .89-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"
        fill="currentColor"
      />
    </AtomIconBase>
  );
}
