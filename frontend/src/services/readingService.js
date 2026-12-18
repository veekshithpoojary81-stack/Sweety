import api from './api';

export async function getReadings(page = 1, limit = 20) {
    const response = await api.get('/readings', {
        params: {
            page,
            limit
        }
    });

    return response.data;
}

export async function addReading(reading) {
    const response = await api.post('/readings', reading);
    return response.data;
}

export async function updateReading(id, reading) {
    const response = await api.put(`/readings/${id}`, reading);
    return response.data;
}

export async function deleteReading(id) {
    const response = await api.delete(`/readings/${id}`);
    return response.data;
}