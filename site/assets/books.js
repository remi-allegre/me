// The page works without this file. It adds the language filter, the list view
// and the details of the book under the pointer.
const main = document.querySelector(".books");
const caption = main.querySelector(".caption");
const params = new URLSearchParams(location.search);
const controls = Object.fromEntries(
  [...main.querySelectorAll("[data-control]")].map((group) => [group.dataset.control, group]),
);
const allowed = (name) => [...controls[name].querySelectorAll("button")].map((button) => button.value);
const state = { language: "", view: "shelf" };

for (const name of Object.keys(state)) {
  if (allowed(name).includes(params.get(name))) state[name] = params.get(name);
}

let picked;
function pick(spine) {
  if (spine === picked) return;
  picked?.classList.remove("picked");
  picked = spine;
  spine.classList.add("picked");
  caption.querySelector("strong").textContent = spine.dataset.title;
  caption.querySelector("span").textContent = spine.dataset.about;
}

function show() {
  main.dataset.view = state.view;
  for (const [name, group] of Object.entries(controls)) {
    for (const button of group.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", button.value === state[name]);
    }
  }
  for (const group of main.querySelectorAll("[data-group]")) {
    const books = [...group.querySelectorAll("[data-language]")];
    for (const book of books) book.hidden = Boolean(state.language) && book.dataset.language !== state.language;
    const count = books.filter((book) => !book.hidden).length;
    group.hidden = count === 0;
    const label = group.querySelector("[data-count]");
    label.textContent = count;
    label.hidden = main.classList.contains("by-author") && count === 1;
  }
  // Keep the choices in the address, and when arranging the books another way.
  const query = new URLSearchParams();
  if (state.language) query.set("language", state.language);
  if (state.view !== "shelf") query.set("view", state.view);
  const search = query.size ? `?${query}` : "";
  history.replaceState(null, "", location.pathname + search + location.hash);
  for (const link of main.querySelectorAll('[aria-label="Arrange by"] a')) link.search = search;
}

for (const [name, group] of Object.entries(controls)) {
  group.hidden = false;
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    state[name] = button.value;
    show();
  });
}
for (const type of ["mouseover", "focusin", "click"]) {
  main.querySelector(".shelf").addEventListener(type, (event) => {
    const spine = event.target.closest(".spine");
    if (spine) pick(spine);
  });
}
show();
