/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const axios = require('axios');

const CLIENT_ID = 'd0b7f73c049d4f079d2c42e15f10568f';
const CLIENT_SECRET = '63a72d79d7744e33906c6fb0c048cb82';

let accessToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
    if (accessToken && Date.now() < tokenExpiry) return accessToken;

    const auth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    const { data } = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            timeout: 20000
        }
    );

    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 5000;
    return accessToken;
}

function formatTrack(track) {
    return {
        name: track.name,
        id: track.id,
        duration_ms: track.duration_ms,
        explicit: track.explicit,
        popularity: track.popularity,
        artists: (track.artists || []).map((a) => a.name),
        album: {
            name: track.album && track.album.name,
            release_date: track.album && track.album.release_date,
            image: (track.album && track.album.images && track.album.images[0] && track.album.images[0].url) || null,
            imageSmall: (track.album && track.album.images && track.album.images.length
                ? track.album.images[track.album.images.length - 1].url
                : null) || null
        },
        url: track.external_urls && track.external_urls.spotify
    };
}

async function searchTrack(query, limit = 8) {
    const q = String(query || '').trim();
    if (!q) throw new Error("Query pencarian wajib diisi.");

    const token = await getAccessToken();
    const { data } = await axios.get('https://api.spotify.com/v1/search', {
        params: { q, type: 'track', market: 'US', limit },
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        timeout: 20000
    });

    const items = (data && data.tracks && data.tracks.items) || [];
    return items.map(formatTrack);
}

class SpotifyDL {
    constructor() {
        this.api = {
            meta: "https://spotify.dlapi.app/api/Gettrack",
            convert: "https://master.dlapi.app/api/v1/convert",
            task: "https://master.dlapi.app/api/v1/tasks"
        };
        this.client = axios.create({
            headers: {
                Authorization: "Bearer pGLXoCsVu0hcstAecIDwlrlbcrUzv0e1cWBJ0yuB",
                "Content-Type": "application/json",
                "User-Agent": "Spotmate/1.0"
            },
            timeout: 30000
        });
    }

    valid(url) {
        return /^(https?:\/\/)?(open\.)?spotify\.com\/(track|album|playlist|artist)\/[a-zA-Z0-9]+/.test(url || '');
    }

    async meta(url) {
        const { data } = await this.client.get(this.api.meta, { params: { spotify_url: url } });
        if (!data) throw new Error("API Data Empty");
        return data;
    }

    async convert(url, format = "mp3") {
        const { data: init } = await this.client.post(this.api.convert, { url, format });
        if (init && init.download_url) return init.download_url;
        const taskId = (init && (init.task_id || init.id));
        if (!taskId) throw new Error("No Task ID received");
        for (let i = 0; i < 60; i++) {
            await new Promise((r) => setTimeout(r, 3000));
            const { data: status } = await this.client.get(`${this.api.task}/${taskId}`);
            if (status && (status.status === "finished" || status.status === "completed")) {
                return (status.result && status.result.download_url) || status.download_url;
            }
            if (status && status.status === "failed") throw new Error("Server-side processing failed");
        }
        throw new Error("Task Timeout");
    }

    async download({ url, format = "mp3" }) {
        if (!this.valid(url)) throw new Error("Invalid Spotify URL");
        const data = await this.meta(url);
        const targetUrl = (data.external_urls && data.external_urls.spotify) || url;
        const downloadUrl = await this.convert(targetUrl, format);
        return {
            title: data.name,
            artist: data.artists ? data.artists.map((a) => a.name).join(", ") : null,
            album: data.album && data.album.name,
            duration: data.duration_ms,
            cover: data.album && data.album.images && data.album.images[0] && data.album.images[0].url,
            download: downloadUrl
        };
    }
}

const dlInstance = new SpotifyDL();

async function downloadTrack(url, format = 'mp3') {
    return await dlInstance.download({ url, format });
}

function isSpotifyUrl(url) {
    return dlInstance.valid(url);
}

module.exports = { searchTrack, downloadTrack, isSpotifyUrl };
