// File names for page screenshots, shared by screens.ts and rating.ts. No side effects on import.

/** EN path to a file-name slug: "/" -> "home", "/posts/series" -> "posts__series". */
export function slug(path: string): string {
  return path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "__");
}

/** The inverse of slug(): "home" -> "/", "posts__series" -> "/posts/series". */
export function unslug(name: string): string {
  return name === "home" ? "/" : `/${name.replace(/__/g, "/")}`;
}
