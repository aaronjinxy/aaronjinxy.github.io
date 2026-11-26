/* 购买页共享逻辑（v1.6 单页静态版）：所有 buy-XXXX.html 单源引用，页面只注入
   window.__FACE__ = { id, priceId, priceLabel }，本文件不写死任何商品参数。
   校验规则（2026-11-26 需求）：必须填写 6 位设备码 + 第二次重复输入确认一致，
   否则结账按钮保持禁用——从源头防抄错/防把示例值当设备码。 */
(function () {
  var FACE = window.__FACE__ || {};
  var c1 = document.getElementById("code1");
  var c2 = document.getElementById("code2");
  var btn = document.getElementById("buyBtn");
  var msg = document.getElementById("msg");
  var ok = document.getElementById("okTag");
  var price = document.getElementById("priceTag");
  if (!(FACE.id && FACE.priceId && c1 && c2 && btn)) return;

  if (price && FACE.priceLabel) price.textContent = FACE.priceLabel;

  function digitsOnly(el) {
    el.value = el.value.replace(/\D/g, "").slice(0, 6);
  }

  function refresh() {
    var a = c1.value, b = c2.value, text = "";
    if (!a) text = "Enter the 6-digit number from the red watermark on your watch (see the photos above).";
    else if (a.length < 6) text = "The device code is exactly 6 digits \u2014 you have typed " + a.length + ".";
    else if (!b) text = "Now re-enter the same 6 digits in the confirm box.";
    else if (a !== b) text = "The two entries do not match \u2014 re-check the number on the red watermark.";
    msg.textContent = text;
    ok.textContent = text ? "" : "\u2713 Device code confirmed \u2014 ready for checkout";
    btn.disabled = !!text;
  }

  [c1, c2].forEach(function (el) {
    el.addEventListener("input", function () { digitsOnly(el); refresh(); });
  });

  btn.addEventListener("click", function () {
    refresh();
    if (btn.disabled) return;
    btn.disabled = true;
    Paddle.Checkout.open({
      items: [{ priceId: FACE.priceId, quantity: 1 }],
      customData: { device_code: c1.value, watch_id: FACE.id }
    });
    setTimeout(function () { btn.disabled = false; }, 1500);
  });

  Paddle.Environment.set("production");
  Paddle.Initialize({ token: "live_ec0e576e25932217ad62acc1b71" });
  refresh();
})();
