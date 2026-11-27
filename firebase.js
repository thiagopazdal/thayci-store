import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, sendEmailVerification, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase, ref, onValue, set, remove, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
const firebaseConfig={apiKey:"AIzaSyBXVgYrK84MkLtnjSLfxYyMgqevzDDIA5g",authDomain:"thayci-store.firebaseapp.com",databaseURL:"https://thayci-store-default-rtdb.firebaseio.com",projectId:"thayci-store",storageBucket:"thayci-store.firebasestorage.app",messagingSenderId:"788119427267",appId:"1:788119427267:web:ab41590e1ec10465fd2a76",measurementId:"G-MS4WKLPLQX"};
const ADMIN="thiagopaz212121@gmail.com",app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app),status=document.getElementById("firebaseStatus");
function setStatus(t,ok=false){if(status){status.textContent=t;status.style.background=ok?"#e8f6ed":"#fff0f2";status.style.color=ok?"#34734a":"#9e4f70"}}
function err(e){return ({"auth/invalid-credential":"Correo o contraseña incorrectos.","auth/email-already-in-use":"Ese correo ya está registrado.","auth/weak-password":"La contraseña debe tener al menos 6 caracteres.","auth/invalid-email":"Correo no válido.","auth/network-request-failed":"Error de conexión.","database/permission-denied":"Firebase rechazó la operación por permisos.","storage/unauthorized":"No tenés permiso para subir imágenes."})[e?.code]||e?.message||"Error Firebase."}
window.thayciFirebase={
 errorMessage:err,
 async register(email,password,name){const c=await createUserWithEmailAndPassword(auth,email,password);await updateProfile(c.user,{displayName:name});await set(ref(db,`clientes/${c.user.uid}/perfil`),{nombre:name,email,creadoEn:serverTimestamp()});await sendEmailVerification(c.user);return c.user},
 async login(email,password){return (await signInWithEmailAndPassword(auth,email,password)).user},
 logout(){return signOut(auth)},
 async saveProduct(p){const u=auth.currentUser;if(!u||u.email!==ADMIN)throw Error("Se requiere la cuenta administradora.");const {id,...data}=p;await set(ref(db,`productos/${id}`),{...data,actualizadoEn:serverTimestamp()})},
 async deleteProduct(id){const u=auth.currentUser;if(!u||u.email!==ADMIN)throw Error("No tenés permisos de administrador.");await remove(ref(db,`productos/${id}`))},
 async imageToDataUrl(file){const u=auth.currentUser;if(!u||u.email!==ADMIN)throw Error("Se requiere administrador verificado.");if(!file||!file.type.startsWith("image/"))throw Error("Elegí un archivo de imagen válido.");if(file.size>8*1024*1024)throw Error("La imagen original debe pesar menos de 8 MB.");const bitmap=await createImageBitmap(file);const max=1100,scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement("canvas");canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);const ctx=canvas.getContext("2d");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();let quality=.78,data=canvas.toDataURL("image/jpeg",quality);while(data.length>650000&&quality>.42){quality-=.08;data=canvas.toDataURL("image/jpeg",quality)}if(data.length>850000)throw Error("La imagen sigue siendo muy pesada. Probá con una imagen más pequeña.");return data},
 async createOrder(items){const u=auth.currentUser;if(!u)throw Error("Iniciá sesión.");const r=push(ref(db,`pedidos/${u.uid}`));await set(r,{items,estado:"pendiente",creadoEn:serverTimestamp()});return r.key}
};
onValue(ref(db,"productos"),s=>{const raw=s.val()||{};window.applyFirebaseProducts(Object.entries(raw).map(([id,v])=>({...v,id})));setStatus("Firebase conectado",true)},e=>{setStatus("Error Firebase");console.error(e)});
onAuthStateChanged(auth,u=>window.applyFirebaseUser(u));
setStatus("Conectando…");
