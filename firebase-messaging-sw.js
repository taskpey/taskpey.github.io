// Shows push notifications when the app is closed. Lives in the site root.
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");
firebase.initializeApp({ apiKey: "AIzaSyDgUuJhYSarW6nadSv5drymbtgMTXS_XAw", authDomain: "taskpey-2158a.firebaseapp.com", projectId: "taskpey-2158a", messagingSenderId: "377131772878", appId: "1:377131772878:web:88a03dc550adaad77d599f" });
firebase.messaging();
