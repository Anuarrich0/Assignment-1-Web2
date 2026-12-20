function sendJson(res, status, body, headers = {}) {
    const json = JSON.stringify(body);

    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        ...headers,
    });

    res.end(json);
}

function sendError(res, status, message, details) {
    const error = { status, message };

    if (details !== undefined) {
        error.details = details;
    }

    sendJson(res, status, { error });
}

async function readJsonObject(req) {
    req.setEncoding('utf8');
    let text = '';

    for await (const chunk of req) {
        text += chunk;
    }

    let body;

    try {
        body = JSON.parse(text);
    } catch {
        return null;
    }

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return null;
    }

    return body;
}

module.exports = { sendJson, sendError, readJsonObject };