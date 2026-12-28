// 全班連線設定（正式版）。這些值本來就會放在網頁裡，不是密碼；真正的保護是資料庫規則。
const cfg = {
  apiKey: "AIzaSyC3GX8iM8DeKlGbaI0Dtc0EDbuEbT84u6M",
  authDomain: "typing-race-29af1.firebaseapp.com",
  databaseURL: "https://typing-race-29af1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "typing-race-29af1",
  messagingSenderId: "737676274108",
  appId: "1:737676274108:web:405910f96eb610d798e3b9"
};
globalThis.FIREBASE_CONFIG = cfg.databaseURL ? cfg : null;
