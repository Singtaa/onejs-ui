// `import styles from "./Foo.module.uss"` gives scoped class names. The build
// writes a typed file beside each sheet; this stands in until the first build.
// src/index.ts refers to it, so an app or a cart that imports onejs-ui has it.
declare module "*.module.uss" {
  const classes: Record<string, string>
  export default classes
}
