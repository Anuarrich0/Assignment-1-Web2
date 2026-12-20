const http = require('node:http');
const { route } = require('./router');
const { sendJson, sendError } = require('./http-utils');

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const info = {
    fullName: 'YOUR FULL NAME',
    group: 'YOUR GROUP',
    variant: 4,
    resource: 'products',
    endpoints: [
        'GET /',
        'GET /api/products?category=electronics',
        'GET /api/products/:id',
        'POST /api/products',
        'PUT /api/products/:id',
        'PATCH /api/products/:id',
        'DELETE /api/products/:id',
    ],
};

const server = http.createServer(async (req, res) => {
    const startedAt = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startedAt;
        console.log(
            `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
        );
    });

    try {
        await route(req, res, info);
    } catch (error) {
        console.error(error);
        sendError(res, 500, 'Internal server error');
    }
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});