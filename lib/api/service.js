const url = "https://menu-backend-xi.vercel.app/service";

export async function fetchServiceData() {
    const res = await fetch(`${url}/list`, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json"
        }
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to create service");
    }

    return res.json();
}

export async function fetchServiceById(id) {
    const res = await fetch(`${url}/${id}`, {
        method: 'GET',
        headers: {
            "Content-Type": "application/json"
        }
    })

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(`Failed to fetch service data`);
    }

    return res.json();
}

export async function createService(data, token) {
    const res = await fetch(`${url}/create`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    if (!res.ok) {
        throw new Error(`Failed to create service data`);
    }

    return res.json();
}

export async function updateService(id, data, token) {
    const res = await fetch(`${url}/update/${id}`, {
        method: 'PUT',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    })

    if (!res.ok) {
        throw new Error(`Failed to update service data`);
    }

    return res.json();
}

export async function deleteService(id, token) {
    const res = await fetch(`${url}/delete/${id}`, {
        method: 'DELETE',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    })

    if (!res.ok) {
        throw new Error(`Failed to delete service data`);
    }

    return res.json();
}

