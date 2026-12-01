// Each folder uses the front file surface from the owner's original PNG.
// A shared crop keeps every file whole; the grid supplies the spacing.
export function mountDrawerFiles(container, cabinet, scene) {
  const evidence = ["Remainders", "Powers", "Euclid", "Inverses", "Fermat", "RSA", "Primes"];
  const labels = scene === "notes" ? evidence : ["PRIME p", "PRIME q", "EXPONENT e"];
  container.dataset.fileCount = String(labels.length);
  labels.forEach((label, index) => {
    const file = document.createElement("button");
    file.type = "button";
    file.className = "archive-file";
    file.setAttribute("aria-label", scene === "notes" ? "A" + (index + 1) + " · " + label : label);
    if (scene === "notes") file.dataset.note = String(index);
    else file.dataset.file = ["p", "q", "e"][index];
    const clip = "folder-surface-" + scene + "-" + index;
    file.innerHTML = '<span class="archive-file-arrival"><span class="archive-file-surface">' +
      '<svg class="archive-file-photo" viewBox="198 149 134 84" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + clip + '"><polygon points="216,180 243,176 247,171 326,168 323,201 202,229 207,192"/></clipPath></defs>' +
      '<image href="photos/evidence-drawer.png" width="360" height="378" clip-path="url(#' + clip + ')"/></svg>' +
      '<span class="archive-file-number" aria-hidden="true">' + (scene === "notes" ? "A" + (index + 1) : ["p", "q", "e"][index]) + '</span>' +
      '</span><span class="archive-file-label">' + label + '</span></span>';
    file.addEventListener("pointerenter", () => {file.dataset.inspected = "true";});
    file.addEventListener("pointerleave", () => {delete file.dataset.inspected;});
    container.append(file);
  });
  return () => container.replaceChildren();
}
