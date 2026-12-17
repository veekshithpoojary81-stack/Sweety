import api from './api';

export async function getReport(type, date, signal) {
    const response = await api.get(`/reports/${type}`, {
        params: { date },
        signal
    });

    return response.data;
}