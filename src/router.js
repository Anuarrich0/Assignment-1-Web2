const { randomUUID } = require('node:crypto');
const { sendJson, sendError, readJsonObject } = require('./http-utils');
const { readAll, changeRecords } = require('./storage');

const productsPath = '/api/products';

const fieldRules = {
    name: {
        required: true,
        valid: (value) => typeof value === 'string' && value.trim().length > 0,
        message: 'name must be a non-empty string',
    },
    category: {
        required: true,
        valid: (value) => typeof value === 'string' && value.trim().length > 0,
        message: 'category must be a non-empty string',
    },
    price: {
        required: true,
        valid: (value) => Number.isFinite(value) && value >= 0,
        message: 'price must be a number greater than or equal to 0',
    },
    inStock: {
        required: false,
        valid: (value) => typeof value === 'boolean',
        message: 'inStock must be a boolean',
    },
};

function validateProduct(body, partial) {
    const data = {};
    const details = [];

    for (const [field, rule] of Object.entries(fieldRules)) {
        if (!Object.hasOwn(body, field)) {
            if (!partial && rule.required) {
                details.push(`${field} is required`);
            }
            continue;
        }

        if (!rule.valid(body[field])) {
            details.push(rule.message);
            continue;
        }

        data[field] = body[field];
    }

    return { data, details };
}

function methodNotAllowed(res, allow) {
    res.setHeader('Allow', allow);
    sendError(res, 405, 'Method not allowed');
}

async function handleChange(req, res, id) {
    const result = await changeRecords(async (products) => {
        const method = req.method;
        const index = products.findIndex((product) => product.id === id);

        if (method !== 'POST' && index === -1) {
            return { status: 404, message: 'Product not found' };
        }

        if (method === 'DELETE') {
            products.splice(index, 1);
            return { status: 204, changed: true };
        }

        const body = await readJsonObject(req);

        if (body === null) {
            return { status: 400, message: 'Body must be a valid JSON object' };
        }

        const { data, details } = validateProduct(body, method === 'PATCH');

        if (details.length > 0) {
            return { status: 400, message: 'Validation failed', details };
        }

        const now = new Date().toISOString();

        if (method === 'POST') {
            const product = {
                ...data,
                id: randomUUID(),
                createdAt: now,
                updatedAt: now,
            };

            products.push(product);
            return { status: 201, changed: true, product };
        }

        const current = products[index];
        const product = {
            ...(method === 'PATCH' ? current : {}),
            ...data,
            id: current.id,
            createdAt: current.createdAt,
            updatedAt: now,
        };

        products[index] = product;
        return { status: 200, changed: true, product };
    });

    if (result.status >= 400) {
        sendError(res, result.status, result.message, result.details);
        return;
    }

    if (result.status === 204) {
        res.writeHead(204);
        res.end();
        return;
    }

    const headers = result.status === 201
        ? { Location: `${productsPath}/${result.product.id}` }
        : {};

    sendJson(res, result.status, { data: result.product }, headers);
}

async function route(req, res, info) {
    const url = new URL(req.url, 'http://localhost');
    const { pathname, searchParams } = url;
    const method = req.method;

    if (pathname === '/') {
        if (method === 'GET') {
            sendJson(res, 200, info);
        } else {
            methodNotAllowed(res, 'GET');
        }
        return;
    }

    if (pathname === productsPath) {
        if (method === 'GET') {
            const products = await readAll();
            const category = searchParams.get('category');
            const data = category === null
                ? products
                : products.filter(
                    (product) => product.category.toLowerCase() === category.toLowerCase()
                );

            sendJson(res, 200, { count: data.length, data });
        } else if (method === 'POST') {
            await handleChange(req, res);
        } else {
            methodNotAllowed(res, 'GET, POST');
        }
        return;
    }

    const match = /^\/api\/products\/([^/]+)$/.exec(pathname);

    if (!match) {
        sendError(res, 404, 'Route not found');
        return;
    }

    const id = match[1];

    if (method === 'GET') {
        const products = await readAll();
        const product = products.find((item) => item.id === id);

        if (product) {
            sendJson(res, 200, { data: product });
        } else {
            sendError(res, 404, 'Product not found');
        }
    } else if (['PUT', 'PATCH', 'DELETE'].includes(method)) {
        await handleChange(req, res, id);
    } else {
        methodNotAllowed(res, 'GET, PUT, PATCH, DELETE');
    }
}

module.exports = { route };
