const url = "https://menu-backend-xi.vercel.app/category";

export async function fetchCategoryData() {
    const res = await fetch(`${url}/list`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        }
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to fetch category");
    }

    return res.json();
}

export async function fetchCategoryById(id) {
    const res = await fetch(`${url}/${id}`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        }
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to fetch category");
    }

    return res.json();
}

export async function createCategory(data, token) {
    const res = await fetch(`${url}/create`, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to create category");
    }

    return res.json();
}

export async function updateCategory(id, data, token) {
    const res = await fetch(`${url}/update/${id}`, {
        method: 'PUT',
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to update category");
    }

    return res.json();
}

export async function deleteCategory(id, token) {
    const res = await fetch(`${url}/delete/${id}`, {
        method: 'DELETE',
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to delete category");
    }

    return res.json();
}