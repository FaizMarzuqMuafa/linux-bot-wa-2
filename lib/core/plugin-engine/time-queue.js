/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Creator      : YannRzy Tech
 * Owner        : ImYanXian
 * Recode       : (Your Name)
 *
 * Developer Channels:
 * • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
 *
 * Info Update Kaguya Channels:
 * • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
 *
 * License      : Proprietary (lihat LICENSE)
 * Copyright © YannRzy Tech 2026
 * All Rights Reserved.
 *
 * Dilarang menghapus credit, menjual ulang, atau menyebarkan
 * script ini tanpa izin tertulis dari YannRzy Tech.
 **/

import { denyOptions } from '../runtime.js'
import { request } from 'undici'
import moment from 'moment-timezone'
import { cpus } from 'os'
import { exec } from 'child_process'
import { matchPlugin } from './plugin-loader.js'


export function mergePlugins(...args) {
    const category = typeof args[0] === 'string' ? args.shift() : null
    const subs = args
    const list = subs.filter(s => typeof s === 'function' && [].concat(s.command || []).length > 0)

    for (const s of list) {
        if (s.command instanceof RegExp) throw new Error('mergePlugins: command regex tidak bisa digabung, ubah ke array')
    }

    const plugin = async (m, ctx) => {
        const sub = list.find(s => matchPlugin(s, ctx.command))
        if (!sub) return false

        const mess = global.mess || {}
        if (sub.owner && !ctx.isOwner) return ctx.reply(mess.owner, denyOptions())
        if (sub.premium && !ctx.isPremium) return ctx.reply(mess.premium, denyOptions())
        if (sub.group && !m.isGroup) return ctx.reply(mess.group, denyOptions())
        if (sub.admin && !ctx.isAdmin) return ctx.reply(mess.admin, denyOptions())
        if (sub.private && m.isGroup) return ctx.reply(mess.private, denyOptions())

        return sub(m, ctx)
    }

    plugin.command = [...new Set(list.flatMap(s => [].concat(s.command).map(String)))]
    plugin.tags = category ? [category] : (list[0]?.tags || ['misc'])
    plugin.commandGroups = list.map(s => ({
        command: [].concat(s.command).map(String),
        tags: category ? [category] : s.tags,
        owner: !!s.owner,
        premium: !!s.premium,
        desc: s.description
    }))

    return plugin
}

const REQUEST_TIMEOUT = 60_000

export async function f(url, responseType = "json", method = "GET", headers = {}, body = null) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)

    try {
        const response = await request(url, {
            method,
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                ...headers
            },
            body,
            signal: controller.signal
        })

        if (response.statusCode >= 400) {
            await response.body.dump()
            return null
        }

        if (responseType === "json") return await response.body.json()
        if (responseType === "text") return await response.body.text()
        if (responseType === "arrayBuffer") return await response.body.arrayBuffer()
        if (responseType === "buffer") return Buffer.from(await response.body.arrayBuffer())

        await response.body.dump()
        return null
    } catch (error) {
        if (controller.signal.aborted) return null
        return null
    } finally {
        clearTimeout(timeoutId)
    }
}

export const TIMEZONE = 'Asia/Jakarta'

moment.locale('id')

export function now() {
    return moment.tz(TIMEZONE)
}

export function formatTime(format = 'HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

export function formatDate(format = 'DD-MM-YYYY') {
    return moment.tz(TIMEZONE).format(format)
}

export function formatDateTime(format = 'DD-MM-YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

export function formatFull(format = 'dddd, DD MMMM YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

export function getHour() {
    return parseInt(moment.tz(TIMEZONE).format('HH'), 10)
}

export function getMinute() {
    return parseInt(moment.tz(TIMEZONE).format('mm'), 10)
}

export function getCurrentTimeString() {
    return moment.tz(TIMEZONE).format('HH:mm')
}

export function fromTimestamp(timestamp, format = 'DD-MM-YYYY HH:mm:ss') {
    return moment(timestamp).tz(TIMEZONE).format(format)
}

export function getLocalDateObject() {
    return moment.tz(TIMEZONE).toDate()
}

export async function safeJson(response, fallback = null) {
  if (!response) return fallback;

  let text = "";
  try {
    if (typeof response.text === "function") text = await response.text();
    else if (typeof response.json === "function") return await response.json();
  } catch {
    return fallback;
  }

  if (!text || !text.trim()) return fallback;

  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

export const CONCURRENCY = Math.max(2, cpus().length)
const TIMEOUT = 60_000

let queue = []
let running = 0

function runNext() {
    while (running < CONCURRENCY && queue.length > 0) {
        const task = queue.shift()
        running++
        task.execute()
            .then(task.resolve)
            .catch(task.reject)
            .finally(() => {
                running--
                runNext()
            })
    }
}

export function queueFFmpeg(command) {
    return new Promise((resolve, reject) => {
        const execute = () => new Promise((res, rej) => {
            const child = exec(command, { maxBuffer: 50 * 1024 * 1024 })
            let timedOut = false
            let stderr = ''

            const timer = setTimeout(() => {
                timedOut = true
                child.kill('SIGKILL')
            }, TIMEOUT)

            child.stderr?.on('data', (chunk) => {
                stderr += chunk
                if (stderr.length > 2000) stderr = stderr.slice(-2000)
            })

            child.on('close', (code) => {
                clearTimeout(timer)
                if (timedOut) return rej(new Error(`FFmpeg timeout (${TIMEOUT / 1000}s)`))
                if (code !== 0) return rej(new Error(`FFmpeg exit code ${code}: ${stderr.split('\n').pop()}`))
                res()
            })

            child.on('error', (err) => {
                clearTimeout(timer)
                rej(err)
            })
        })

        queue.push({ execute, resolve, reject })
        runNext()
    })
}

export function getQueueStats() {
    return {
        running,
        queued: queue.length,
        concurrency: CONCURRENCY
    }
}
