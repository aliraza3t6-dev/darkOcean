const productRows = document.getElementById("productRows");
const cartSummary = document.getElementById("cartSummary");
const ordersList = document.getElementById("ordersList");
const logoutBtn = document.getElementById("logoutBtn");
const adminGreeting = document.getElementById("adminGreeting");
const productForm = document.getElementById("productForm");
const addProductBtn = document.getElementById("addProductBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const productFormStatus = document.getElementById("productFormStatus");
const editorTitle = document.getElementById("editorTitle");

function setFormStatus(message, type) {
    productFormStatus.innerText = message;
    productFormStatus.classList.remove("is-error", "is-success");

    if (type === "error") {
        productFormStatus.classList.add("is-error");
    }

    if (type === "success") {
        productFormStatus.classList.add("is-success");
    }
}

function ensureAdminAccess() {
    const session = window.darkOcean.getUserSession();
    if (!session.active || session.role !== "admin") {
        window.location.href = "login.html?admin=1";
        return false;
    }

    const adminName = session.name || "Dark Ocean Admin";
    if (adminGreeting) {
        adminGreeting.innerText = `${adminName}, this dashboard summarizes your current storefront catalog, local cart activity, and recent local orders.`;
    }

    return true;
}

function getCatalog() {
    return window.darkOcean.getCatalog();
}

function getCartData() {
    return window.darkOcean.getCart();
}

function getOrderData() {
    return window.darkOcean.getOrders();
}

function renderStats() {
    const cart = getCartData();
    const catalog = getCatalog();
    const categories = new Set(catalog.map((product) => product.category));
    const cartUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartValue = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

    document.getElementById("statProducts").innerText = catalog.length;
    document.getElementById("statCategories").innerText = categories.size;
    document.getElementById("statCartItems").innerText = cartUnits;
    document.getElementById("statCartValue").innerText = window.darkOcean.formatCurrency(cartValue);
}

function renderProducts() {
    if (!productRows) {
        return;
    }

    productRows.innerHTML = getCatalog().map((product) => `
        <tr>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${window.darkOcean.formatCurrency(product.price)}</td>
            <td>
                <button class="table-btn" type="button" data-edit-id="${product.id}">Edit</button>
                <button class="table-btn" type="button" data-delete-id="${product.id}">Delete</button>
            </td>
        </tr>
    `).join("");
}

function renderCartSummary() {
    if (!cartSummary) {
        return;
    }

    const cart = getCartData();

    if (!cart.length) {
        cartSummary.innerHTML = '<div class="admin-list-item"><strong>No active carts</strong><p>The cart is currently empty on this device.</p></div>';
        return;
    }

    cartSummary.innerHTML = cart.map((item) => `
        <div class="admin-list-item">
            <strong>${item.name}</strong>
            <p>${item.size ? `Size ${item.size} - ` : ""}Qty ${item.quantity}</p>
            <p>${window.darkOcean.formatCurrency(item.price * item.quantity)}</p>
        </div>
    `).join("");
}

function renderOrders() {
    if (!ordersList) {
        return;
    }

    const orders = getOrderData();

    if (!orders.length) {
        ordersList.innerHTML = '<div class="admin-list-item"><strong>No orders yet</strong><p>Orders placed from checkout will appear here.</p></div>';
        return;
    }

    ordersList.innerHTML = orders.map((order) => {
        const clientName = order.shipping && order.shipping.fullName ? order.shipping.fullName : (order.client || "Website Customer");
        return `
            <div class="admin-list-item">
                <strong>${order.id || "DO-0000"}</strong>
                <p>${clientName}</p>
                <p>${order.status || "Pending"}</p>
                <p>${window.darkOcean.formatCurrency(order.total || 0)}</p>
            </div>
        `;
    }).join("");
}

function resetProductForm() {
    productForm.reset();
    document.getElementById("productId").value = "";
    editorTitle.innerText = "Create a new product";
    setFormStatus("", "");
}

function fillProductForm(productId) {
    const product = getCatalog().find((item) => String(item.id) === String(productId));

    if (!product) {
        return;
    }

    document.getElementById("productId").value = product.id;
    document.getElementById("productNameInput").value = product.name;
    document.getElementById("productCategoryInput").value = product.category;
    document.getElementById("productPriceInput").value = product.price;
    document.getElementById("productImageInput").value = product.image;
    document.getElementById("productGalleryInput").value = (product.gallery || []).join("\n");
    document.getElementById("productDescriptionInput").value = product.description;
    editorTitle.innerText = `Edit ${product.name}`;
    setFormStatus("", "");
}

function deleteProduct(productId) {
    const id = Number(productId);
    if (!id) {
        return;
    }

    window.darkOcean.checkBackend().then(async (available) => {
        if (available) {
            try {
                await window.darkOcean.apiFetch("/products/delete.php", {
                    method: "POST",
                    body: { id }
                });
                await window.darkOcean.refreshCatalogFromBackend();
                renderStats();
                renderProducts();
                setFormStatus("Product deleted successfully.", "success");
                return;
            } catch (error) {
                setFormStatus(error.message || "Delete failed.", "error");
                return;
            }
        }

        const catalog = getCatalog();
        const filteredCatalog = catalog.filter((product) => String(product.id) !== String(id));

        if (filteredCatalog.length === catalog.length) {
            return;
        }

        window.darkOcean.saveCatalog(filteredCatalog);
        renderStats();
        renderProducts();
        setFormStatus("Product deleted successfully.", "success");
    });
}

function saveProduct(event) {
    event.preventDefault();

    const formData = new FormData(productForm);
    const productId = String(formData.get("productId") || "").trim();
    const galleryInput = String(formData.get("productGallery") || "").trim();
    const imagePath = String(formData.get("productImage") || "").trim();

    const productPayload = {
        id: productId ? Number(productId) : null,
        name: String(formData.get("productName") || "").trim(),
        category: String(formData.get("productCategory") || "").trim(),
        price: Number(formData.get("productPrice") || 0),
        image: imagePath,
        gallery: galleryInput ? galleryInput.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) : [imagePath],
        description: String(formData.get("productDescription") || "").trim()
    };

    if (!productPayload.name || !productPayload.category || !productPayload.image || !productPayload.description) {
        setFormStatus("Please complete all product fields.", "error");
        return;
    }

    if (productPayload.price <= 0) {
        setFormStatus("Price must be greater than 0.", "error");
        return;
    }

    window.darkOcean.checkBackend().then(async (available) => {
        if (available) {
            try {
                if (productPayload.id) {
                    await window.darkOcean.apiFetch("/products/update.php", {
                        method: "POST",
                        body: {
                            id: productPayload.id,
                            ...productPayload
                        }
                    });
                    setFormStatus("Product updated successfully.", "success");
                } else {
                    await window.darkOcean.apiFetch("/products/create.php", {
                        method: "POST",
                        body: productPayload
                    });
                    setFormStatus("New product added successfully.", "success");
                }

                await window.darkOcean.refreshCatalogFromBackend();
                renderStats();
                renderProducts();
                resetProductForm();
                return;
            } catch (error) {
                setFormStatus(error.message || "Save failed.", "error");
                return;
            }
        }

        const catalog = getCatalog();
        const resolvedId = productId ? Number(productId) : window.darkOcean.getNextProductId();
        const localPayload = { ...productPayload, id: resolvedId };
        const existingIndex = catalog.findIndex((product) => String(product.id) === String(resolvedId));

        if (existingIndex >= 0) {
            catalog[existingIndex] = localPayload;
            setFormStatus("Product updated successfully.", "success");
        } else {
            catalog.push(localPayload);
            setFormStatus("New product added successfully.", "success");
        }

        window.darkOcean.saveCatalog(catalog);
        renderStats();
        renderProducts();
        resetProductForm();
    });
}

async function initAdminDashboard() {
    await window.darkOcean.refreshSessionFromBackend();

    if (!ensureAdminAccess()) {
        return;
    }

    const backendAvailable = await window.darkOcean.checkBackend();
    if (backendAvailable) {
        await window.darkOcean.refreshCatalogFromBackend();
        await window.darkOcean.refreshOrdersFromBackend(true);
    }

    renderStats();
    renderProducts();
    renderCartSummary();
    renderOrders();
}

initAdminDashboard();

if (productRows) {
    productRows.addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-edit-id]");
        const deleteButton = event.target.closest("[data-delete-id]");

        if (editButton) {
            fillProductForm(editButton.dataset.editId);
        }

        if (deleteButton) {
            deleteProduct(deleteButton.dataset.deleteId);
        }
    });
}

if (productForm) {
    productForm.addEventListener("submit", saveProduct);
}

if (addProductBtn) {
    addProductBtn.addEventListener("click", resetProductForm);
}

if (resetFormBtn) {
    resetFormBtn.addEventListener("click", resetProductForm);
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        window.darkOcean.clearUserSession();
        window.location.href = "login.html";
    });
}
