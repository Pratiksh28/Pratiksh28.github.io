/* Pratiksha Bundile – portfolio JavaScript (shared by all pages) */

/* ---------- Theme button ---------- */
const themeBtn = document.getElementById("theme-btn");

function updateThemeIcon() {
  const isDark = document.documentElement.classList.contains("dk");
  themeBtn.textContent = isDark ? "Light" : "Dark"; // names the theme you switch TO
}

themeBtn.addEventListener("click", function () {
  // classList.toggle adds the class if missing, removes it if present, and returns the new state
  const isDark = document.documentElement.classList.toggle("dk");
  // localStorage keeps the choice across pages and refreshes (strings only)
  localStorage.setItem("pb-theme", isDark ? "dark" : "light");
  updateThemeIcon();
});

updateThemeIcon();

/* ---------- Phone menu (☰) ---------- */
const menuBtn = document.getElementById("menu-btn");
const nav = document.querySelector("nav");

menuBtn.addEventListener("click", function () {
  const isOpen = nav.classList.toggle("show");
  menuBtn.setAttribute("aria-expanded", isOpen); // tells screen readers if the menu is open
});

/* ---------- Fade-up on scroll ---------- */
// IntersectionObserver tells us when an element enters the screen (cheaper than a scroll listener)
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealItems.length) {
  document.documentElement.classList.add("reveal-on"); // only hide items when JS can show them again
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target); // animate once, then stop watching
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(function (el) { observer.observe(el); });
}

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Missing photos ---------- */
// An <img> fires an "error" event when its file can't load; we replace it with a placeholder
document.querySelectorAll("img[data-photo]").forEach(function (img) {
  img.addEventListener("error", function () {
    const box = document.createElement("div");
    box.className = "photo-missing";
    box.innerHTML = "<span>PB</span><small>Add " + img.getAttribute("src") + "</small>";
    img.replaceWith(box);
  });
});

/* ---------- Contact form → Gmail via EmailJS ---------- */
// A static site has no server to send email, so EmailJS does it for us.
// The public key is meant to be visible: protect it with your domain in
// EmailJS → Account → Security → Allowed origins.
const EMAILJS_PUBLIC_KEY = "KqXWKRnjzHFkmCH_B";
const EMAILJS_SERVICE_ID = "service_cz79r3g";
const EMAILJS_TEMPLATE_ID = "template_zho00ty";

const form = document.getElementById("contact-form"); // null on every page except contact.html

if (form) {
  const msg = document.getElementById("form-msg");
  const sendBtn = document.getElementById("send-btn");
  const keysAdded = !EMAILJS_PUBLIC_KEY.startsWith("YOUR_");

  if (keysAdded && window.emailjs) {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the default form submit (page reload)

    if (!keysAdded) {
      msg.textContent = "The contact form is not connected yet (add EmailJS keys in js/script.js).";
      return;
    }

    sendBtn.disabled = true; // prevents double sending while waiting
    sendBtn.textContent = "Sending…";
    msg.textContent = "";

    // emailjs.send returns a Promise: .then = success, .catch = failure, .finally = always
    emailjs
      .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        // form.<name> reads an input by its name attribute.
        // Both name styles are sent, so {{from_name}} or {{name}} both work in the template.
        from_name: form.from_name.value,
        from_email: form.from_email.value,
        name: form.from_name.value,
        email: form.from_email.value,
        title: "Portfolio contact form",
        message: form.message.value,
      })
      .then(function () {
        msg.textContent = "Thank you! Your message has been sent. I'll reply soon.";
        form.reset();
      })
      .catch(function (error) {
        console.error("EmailJS error:", error);
        msg.textContent = "Sorry, something went wrong. Please email me at sakshibundile28@gmail.com.";
      })
      .finally(function () {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send message";
      });
  });
}
