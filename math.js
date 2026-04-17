// static matricies (default)
// 1  0  0  0
// 0  1  0  0
// 0  0  1  0
// 0  0  0  1
function mat4Identity() {
    const result = new Float32Array(16);
    for(let i = 0; i < 4; i++) {
        result[i * 4 + i] = 1;
    }
    return result;
}

// 1  0  0  tx
// 0  1  0  ty
// 0  0  1  tz
// 0  0  0  1
function mat4Translation(tx, ty, tz) {
    const result = mat4Identity();
    result[3] = tx;
    result[7] = ty;
    result[11] = tz;
    return result;
}

// sx  0   0   0
// 0   sy  0   0
// 0   0   sz  0
// 0   0   0   1
function mat4Scale(sx, sy, sz) {
    const result = mat4Identity();
    result[0] = sx;
    result[5] = sy;
    result[10] = sz;
    return result;
}

// 1   0        0     0
// 0   cos(a)  -sin(a)  0
// 0   sin(a)   cos(a)  0
// 0   0        0     1
function mat4RotationX(angle) {
    const result = mat4Identity();
    result[5] = Math.cos(angle);
    result[6] = -Math.sin(angle);
    result[9] = Math.sin(angle);
    result[10] = Math.cos(angle);
    return result;
}

// cos(a)   0  sin(a)  0
// 0        1  0       0
// -sin(a)  0  cos(a)  0
//0        0  0       1
function mat4RotationY(angle) {
    const result = mat4Identity();
    result[0] = Math.cos(angle);
    result[2] = Math.sin(angle);
    result[8] = -Math.sin(angle);
    result[11] = Math.cos(angle);
    return result;
}

// cos(a)  -sin(a)  0  0
// sin(a)   cos(a)  0  0
// 0        0       1  0
// 0        0       0  1
function mat4RotationZ(angle) {
    const result = mat4Identity();
    result[0] = Math.cos(angle);
    result[1] = -Math.sin(angle);
    result[4] = Math.sin(angle);
    result[5] = Math.cos(angle);
    return result;
}

// matrix multiplication
function mat4Multiply(a, b) {
    const result = new Float32Array(16);
    for(let i = 0; i < 4; i++) {
        for(let j = 0; j < 4; j++) {
            for(let k = 0; k < 4; k++) {
                result[i*4+j] += a[i*4+k] * b[k*4+j];
            }
        }
    }
    return result;
}

// f/a   0    0                        0
// 0     f    0                        0
// 0     0    (far+near)/(near-far)    (2*far*near)/(near-far)
// 0     0   -1                        0
// f = 1/tan(fov/2) — focal length based on FOV
// a = aspect ratio (width/height)
// near/far = clip planes
function mat4Perspective(fov, aspect, near, far) {
    const f = 1/Math.tan(fov/2)
    const result = new Float32Array(16);
    result[0] = f/aspect;
    result[5] = f;
    result[10] = (far+near)/(near-far) ;
    result[11] = (2*far*near)/(near-far);
    result[14] = -1;
    return result;
}

// vec3 stuff
function vec3Normalize(v) { // unit vector / direction of vector
    const len = Math.sqrt(v[0]*v[0] + v[1]*v[1] + v[2]*v[2]);
    return new Float32Array([v[0]/len, v[1]/len, v[2]/len]);
}

function vec3Dot(a, b) { // dot product - how much 2 vectors point in the same direction
    return(a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
}

function vec3Cross(a, b) { // cross product - vector that is perp to both input vectors
    return new Float32Array([
        (a[1] * b[2]) - (a[2] * b[1]),
        (a[2] * b[0]) - (a[0] * b[2]),
        (a[0] * b[1]) - (a[1] * b[0])
    ]);
}

function vec3Add(a, b) { // add 2 vectors
    return new Float32Array([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
}

function vec3Scale(v, s) {
    return new Float32Array([v[0]*s, v[1]*s, v[2]*s]);
}

// right.x      right.y      right.z      -right.dot(eye)
// up.x         up.y         up.z         -up.dot(eye)
// -forward.x  -forward.y   -forward.z    forward.dot(eye)
// 0            0            0            1
// forward = normalize(target - eye) — the direction the camera is looking
// right = normalize(forward.cross(up)) — the camera's right direction
// up = right.cross(forward) — recalculate up to make it perfectly perpendicular
function mat4LookAt(eye, target, up) {
    const camForward = vec3Normalize(new Float32Array([
        target[0] - eye[0],
        target[1] - eye[1],
        target[2] - eye[2]
    ]));
    const camRight = vec3Normalize(vec3Cross(camForward, up));
    const camUp = vec3Normalize(vec3Cross(camRight, camForward));
    const result = mat4Identity();
    result[0] = camRight[0];
    result[1] = camRight[1];
    result[2] = camRight[2];
    result[3] = -vec3Dot(camRight, eye);

    result[4] = camUp[0];
    result[5] = camUp[1];
    result[6] = camUp[2];
    result[7] = -vec3Dot(camUp, eye);

    result[8]  = -camForward[0];
    result[9]  = -camForward[1];
    result[10] = -camForward[2];
    result[11] = vec3Dot(camForward, eye);

    result[12] = 0;
    result[13] = 0;
    result[14] = 0;
    result[15] = 1;
    return result;
}