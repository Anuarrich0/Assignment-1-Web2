const fs = require('node:fs/promises');
const path = require('node:path');

const dataDirectory = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDirectory, 'products.json');
const temporaryFile = path.join(dataDirectory, 'products.json.tmp');

let pendingWrite = Promise.resolve();

async function readAll() {
    try {
        const text = await fs.readFile(dataFile, 'utf8');
        return JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }

        await fs.mkdir(dataDirectory, { recursive: true });

        try {
            await fs.writeFile(dataFile, '[]\n', { encoding: 'utf8', flag: 'wx' });
            return [];
        } catch (writeError) {
            if (writeError.code !== 'EEXIST') {
                throw writeError;
            }

            return readAll();
        }
    }
}

function changeRecords(change) {
    const operation = pendingWrite.then(async () => {
        const products = await readAll();
        const result = await change(products);

        if (result.changed) {
            await fs.writeFile(
                temporaryFile,
                `${JSON.stringify(products, null, 2)}\n`,
                'utf8'
            );
            await fs.rename(temporaryFile, dataFile);
        }

        return result;
    });

    pendingWrite = operation.catch(() => { });
    return operation;
}

module.exports = { readAll, changeRecords };