function makeNode(type) {
    return { type, value: 0, varName: '', op: '', func: '', left: null, right: null, child: null };
}

function evaluate(node, x, y, z) {
    if (node === null) return 0;
    if (node.type === 'number') return node.value;
    if (node.type === 'variable') return node.varName === 'x' ? x : node.varName === 'y' ? y : z;
    if (node.type === 'operator') {
        const left = evaluate(node.left, x, y, z);
        const right = evaluate(node.right, x, y, z);
        if (node.op === '+') return left + right;
        if (node.op === '-') return left - right;
        if (node.op === '*') return left * right;
        if (node.op === '/') return left / right;
        if (node.op === '^') return Math.pow(left, right);
    }
    if (node.type === 'function') {
        const n = evaluate(node.child, x, y, z);
        if (node.func === 'sin') return Math.sin(n);
        if (node.func === 'cos') return Math.cos(n);
        if (node.func === 'tan') return Math.tan(n);
        if (node.func === 'sqrt') return Math.sqrt(n);
        if (node.func === 'sign') return n > 0 ? 1 : n < 0 ? -1 : 0;
        if (node.func === 'abs') return Math.abs(n);
        if (node.func === 'floor') return Math.floor(n);
        if (node.func === 'ceil') return Math.ceil(n);
        if (node.func === 'round') return Math.round(n);
        if (node.func === 'log') return Math.log(n);
        if (node.func === 'exp') return Math.exp(n);
        if (node.func === 'asin') return Math.asin(n);
        if (node.func === 'acos') return Math.acos(n);
        if (node.func === 'atan') return Math.atan(n);
    }
    return 0;
}

function parsePrimary(expr, pos) {
    while (pos < expr.length && expr[pos] === ' ') pos++;
        if (expr[pos] === '-' && (pos === 0 || '(+*/-^'.includes(expr[pos-1]))) {
        pos++;
        const [operand, newPos] = parsePrimary(expr, pos);
        const zero = makeNode('number');
        zero.value = 0;
        const node = makeNode('operator');
        node.op = '-';
        node.left = zero;
        node.right = operand;
        return [node, newPos];
    }
    if (/[0-9]/.test(expr[pos]) || expr[pos] === '.') {
        let start = pos;
        while (pos < expr.length && (/[0-9]/.test(expr[pos]) || expr[pos] === '.')) pos++;
        const node = makeNode('number');
        node.value = parseFloat(expr.slice(start, pos));
        return [node, pos];
    }
    if (expr[pos] === 'x' || expr[pos] === 'y' || expr[pos] === 'z') {
        const node = makeNode('variable');
        node.varName = expr[pos];
        return [node, pos + 1];
    }
    if (/[a-zA-Z]/.test(expr[pos])) {
        let start = pos;
        while (pos < expr.length && expr[pos] !== '(') pos++;
        const funcName = expr.slice(start, pos);
        pos++; // skip (
        const [inner, newPos] = parseExpr(expr, pos);
        const node = makeNode('function');
        node.func = funcName;
        node.child = inner;
        return [node, newPos + 1]; // +1 to skip )
    }
    if (expr[pos] === '(') {
        const [inner, newPos] = parseExpr(expr, pos + 1);
        return [inner, newPos + 1]; // +1 to skip )
    }
    return [makeNode('number'), pos];
}

function parsePower(expr, pos) {
    let [left, newPos] = parsePrimary(expr, pos);
    while (newPos < expr.length && expr[newPos] === '^') {
        const [right, rPos] = parsePower(expr, newPos + 1);
        const node = makeNode('operator');
        node.op = '^';
        node.left = left;
        node.right = right;
        left = node;
        newPos = rPos;
    }
    return [left, newPos];
}

function parseTerm(expr, pos) {
    let [left, newPos] = parsePower(expr, pos);
    while (newPos < expr.length && (expr[newPos] === '*' || expr[newPos] === '/')) {
        const op = expr[newPos];
        const [right, rPos] = parsePower(expr, newPos + 1);
        const node = makeNode('operator');
        node.op = op;
        node.left = left;
        node.right = right;
        left = node;
        newPos = rPos;
    }
    return [left, newPos];
}

function parseExpr(expr, pos) {
    let [left, newPos] = parseTerm(expr, pos);
    while (newPos < expr.length && (expr[newPos] === '+' || expr[newPos] === '-')) {
        const op = expr[newPos];
        const [right, rPos] = parseTerm(expr, newPos + 1);
        const node = makeNode('operator');
        node.op = op;
        node.left = left;
        node.right = right;
        left = node;
        newPos = rPos;
    }
    return [left, newPos];
}

function parse(expr) {
    const [node] = parseExpr(expr, 0);
    return node;
}