// =============================================
// firebase-init.js
// Configuración de Firebase + helpers genéricos
// para reemplazar el uso de localStorage.
// =============================================

// 1) PEGÁ ACÁ el objeto que te dio Firebase al registrar la app web
//    (Firebase console → ⚙️ Configuración del proyecto → Tus apps → SDK setup)
const firebaseConfig = {
    apiKey:            "AIzaSyChJZ85i7oWdJ1Zd5jHpTJB9m466ZOt8Vk",
    authDomain:         "ccc-reparacion.firebaseapp.com",
    projectId:          "ccc-reparacion",
    storageBucket:      "ccc-reparacion.firebasestorage.app",
    messagingSenderId:  "1014712139301",
    appId:              "1:1014712139301:web:00a6013a77fa98e6c0c9cc"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Login anónimo: no le pide nada al usuario, pero evita que cualquier
// bot/crawler que encuentre la URL de tu proyecto pueda leer/escribir
// la base sin siquiera cargar tu página. Combinado con las reglas de
// seguridad de Firestore (allow read, write: if request.auth != null).
const listosParaUsarFirebase = firebase.auth().signInAnonymously()
    .catch(err => console.error("Error de autenticación anónima:", err));

// Todos los "datos" de la app viven como documentos dentro de esta
// única colección (uno por cada tabla: ordenes, caja, stock, etc.)
const COLECCION_CCC = "cccData";

// ── LECTURA ÚNICA ──────────────────────────────
// Trae el valor actual de un documento, una sola vez.
function dbGetOnce(key, valorPorDefecto){
    return listosParaUsarFirebase.then(() =>
        db.collection(COLECCION_CCC).doc(key).get()
            .then(snap => (snap.exists && snap.data().value !== undefined)
                ? snap.data().value
                : valorPorDefecto)
            .catch(err => {
                console.error(`Error leyendo "${key}" de Firebase:`, err);
                return valorPorDefecto;
            })
    );
}

// ── ESCRITURA ───────────────────────────────────
// Sobreescribe el valor completo de un documento.
function dbSet(key, valor){
    return listosParaUsarFirebase.then(() =>
        db.collection(COLECCION_CCC).doc(key).set({ value: valor })
            .catch(err => console.error(`Error guardando "${key}" en Firebase:`, err))
    );
}

// ── ESCUCHA EN TIEMPO REAL ─────────────────────
// Ejecuta callback(valor) cada vez que cambia el documento
// (incluida la primera vez que se lee). Así, si otro dispositivo
// modifica los datos, este dispositivo se entera solo.
function dbEscuchar(key, valorPorDefecto, callback){
    listosParaUsarFirebase.then(() => {
        db.collection(COLECCION_CCC).doc(key).onSnapshot(
            snap => {
                const valor = (snap.exists && snap.data().value !== undefined)
                    ? snap.data().value
                    : valorPorDefecto;
                callback(valor);
            },
            err => {
                console.error(`Error escuchando "${key}" en Firebase:`, err);
                callback(valorPorDefecto);
            }
        );
    });
}