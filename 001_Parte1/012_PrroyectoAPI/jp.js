// TODO: constante base de la API
const BASE = "https://jsonplaceholder.typicode.com";

// TODO: referencias al DOM
const listEl = document.getElementById("list");
const detailEl = document.getElementById("detail");
const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("body");
const createBtn = document.getElementById("create");
const searchInput = document.getElementById("search");
const template = document.getElementById("post-template");

let posts = [];
let page = 1;
const limit = 10;

// TODO: GET todos los posts (limit 10)
async function getPosts(currentPage = page, currentLimit = limit) {
  // fetch a `${BASE}/posts?_limit=10`, comprobar res.ok, devolver json
  const res = await fetch(`${BASE}/posts?_page=${currentPage}&_limit=${currentLimit}`);
  if (!res.ok) throw new Error("Error al obtener los posts");
  return await res.json();
}

// TODO: GET un post por id
async function getPost(id) {
  // fetch a `${BASE}/posts/${id}`
  const res = await fetch(`${BASE}/posts/${id}`);
  if (!res.ok) throw new Error("Error al obtener el post");
  return await res.json();
}

// TODO: GET comentarios de un post
async function getComments(postId) {
  // fetch a `${BASE}/comments?postId=${postId}`
  const res = await fetch(`${BASE}/comments?postId=${postId}`);
  if (!res.ok) throw new Error("Error al obtener los comentarios");
  return await res.json();
}

// TODO: POST crear post
async function createPost(title, body) {
  // fetch con method POST, headers Content-Type, body JSON
  const res = await fetch(`${BASE}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ title, body })
  });
  if (!res.ok) throw new Error("Error al crear el post");
  return await res.json();
}

// TODO: DELETE eliminar post
async function deletePost(id) {
  // fetch con method DELETE
  const res = await fetch(`${BASE}/posts/${id}`, {
    method: "DELETE"
  });
  if (!res.ok) throw new Error("Error al eliminar el post");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}

// TODO: renderizar usando el template y cloneNode(true)
function renderPosts(list) {
  // limpiar listEl
  // si lista vacía mostrar "Sin resultados"
  // por cada post: clonar template.content, rellenar título/cuerpo, añadir listeners, append
  listEl.innerHTML = "";
  if (list.length === 0) {
    listEl.textContent = "Sin resultados";
    return;
  }
  for (const post of list) {
    const clone = template.content.cloneNode(true);
    const titleEl = clone.querySelector(".post-title");
    const bodyEl = clone.querySelector(".post-body");
    const deleteBtn = clone.querySelector(".del");
    const viewBtn = clone.querySelector(".view");

    titleEl.textContent = post.title;
    bodyEl.textContent = post.body;

    viewBtn.addEventListener("click", async () => {
      try {
        const postDetail = await getPost(post.id);
        const comments = await getComments(post.id);
        detailEl.innerHTML = `<h2>${escapeHtml(postDetail.title)}</h2><p>${escapeHtml(postDetail.body)}</p><h3>Comments</h3><ul>${comments.map(c => `<li>${escapeHtml(c.name)}: ${escapeHtml(c.body)}</li>`).join("")}</ul>`;
      } catch (error) {
        detailEl.textContent = "Error al cargar el detalle del post";
      }
    });

    deleteBtn.addEventListener("click", async () => {
      try {
        await deletePost(post.id);
        posts = posts.filter(p => p.id !== post.id);
        applyFilter();
      } catch (error) {
        alert("Error al eliminar el post");
      }
    });

    listEl.appendChild(clone);
  }
}

function applyFilter() {
  // filtrar posts por título según searchInput y llamar a renderPosts
  const filterText = searchInput.value.trim().toLowerCase();
  const filteredPosts = posts.filter(post => post.title.toLowerCase().includes(filterText));
  renderPosts(filteredPosts);
}

const paginacionEl = document.createElement("div");
paginacionEl.style.display = "flex";
paginacionEl.style.gap = "10px";
paginacionEl.style.justifyContent = "center";
paginacionEl.style.marginTop = "20px";

const btnAntes = document.createElement("button");
btnAntes.textContent = "Anterior";
btnAntes.className = "btn ghost";

const pageInfoEl = document.createElement("span");
pageInfoEl.style.alignSelf = "center";

const btnSiguiente = document.createElement("button");
btnSiguiente.textContent = "Siguiente";
btnSiguiente.className = "btn ghost";

paginacionEl.append(btnAntes, pageInfoEl, btnSiguiente);
listEl.after(paginacionEl);

function actualizarPaginacion(fetchedCount) {
  pageInfoEl.textContent = `Página ${page}`;
  btnAntes.disabled = page === 1;
  btnSiguiente.disabled = fetchedCount < limit;
}

async function cargarPagina(targetPage) {
  page = targetPage;
  try {
    const data = await getPosts(targetPage, limit);
    posts = data;
    applyFilter();
    actualizarPaginacion(data.length);
  } catch (error) {
    listEl.textContent = "Error al cargar los posts";
  }
}

btnAntes.addEventListener("click", () => {
  if (page > 1) cargarPagina(page - 1);
});

btnSiguiente.addEventListener("click", () => {
  cargarPagina(page + 1);
});

// TODO: eventos
searchInput.addEventListener("input", applyFilter);

createBtn.addEventListener("click", async () => {
  // leer inputs, validar, crear, unshift, applyFilter, limpiar
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body) {
    alert("Título y cuerpo son obligatorios");
    return;
  }
  try {
    const newPost = await createPost(title, body);
    const safePost = {
      ...newPost,
      id: posts.some((p) => p.id === newPost.id) ? Date.now() : newPost.id,
    };
    posts.unshift(safePost);
    applyFilter();
    titleInput.value = "";
    bodyInput.value = "";
  } catch (error) {
    alert("Error al crear el post");
  }
});

// TODO: carga inicial
(async () => {
  // getPosts -> posts -> applyFilter, con try/catch
  await cargarPagina(1);
})();