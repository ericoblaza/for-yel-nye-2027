const qrImage = document.getElementById("qrImage");
const giftUrl = document.getElementById("giftUrl");

const surpriseUrl = window.CAPSULE_SHARE_URL || new URL("./", window.location.href).href;
giftUrl.textContent = surpriseUrl;
qrImage.src = `assets/heart-qr.png?v=${Date.now()}`;
qrImage.onerror = () => {
  qrImage.alt = "QR code is not generated yet";
};
