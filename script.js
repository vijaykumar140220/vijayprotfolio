(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Footer year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      menuToggle.innerHTML = `<i class="bi ${isOpen ? "bi-x-lg" : "bi-list"}"></i>`;
    });
    $$("a", navLinks).forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      menuToggle.innerHTML = '<i class="bi bi-list"></i>';
    }));
  }

  // Certificates: list -> image preview -> back to list, all inside one modal.
  const modal = $("#certificationsModal");
  const openButton = $("#openCertifications");
  const panel = $(".modal-panel", modal);
  const listView = $("#certListView");
  const viewer = $("#certViewer");
  const viewerTitle = $("#certViewerTitle");
  const viewerImage = $("#certViewerImage");
  const originalLink = $("#openOriginalCertificate");
  const missingMessage = $("#certMissing");
  const backButton = $("#backToCertList");
  let lastFocusedElement = null;

  const certificates = {
    python: {
      title: "Python Programming",
      src: "assets/one.png"
    },
    frontend: {
      title: "Frontend Development",
      // Add your actual Frontend Development certificate with this exact filename.
      src: "assets/two.png"
    }
  };

  function openModal() {
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    showList();
    setTimeout(() => $(".modal-close", modal)?.focus(), 30);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    viewerImage.removeAttribute("src");
    lastFocusedElement?.focus();
  }

  function showList() {
    listView.hidden = false;
    viewer.hidden = true;
    panel.scrollTop = 0;
  }

  function showCertificate(key) {
    const certificate = certificates[key];
    if (!certificate) return;

    listView.hidden = true;
    viewer.hidden = false;
    viewerTitle.textContent = certificate.title;
    viewerImage.alt = `${certificate.title} certificate`;
    viewerImage.src = certificate.src;
    originalLink.href = certificate.src;
    missingMessage.hidden = true;
    viewerImage.hidden = false;
    originalLink.hidden = false;
    panel.scrollTop = 0;

    viewerImage.onerror = () => {
      viewerImage.hidden = true;
      originalLink.hidden = true;
      missingMessage.hidden = false;
    };
  }

  openButton?.addEventListener("click", openModal);
  $$("[data-certificate]", modal).forEach(button => {
    button.addEventListener("click", () => showCertificate(button.dataset.certificate));
  });
  backButton?.addEventListener("click", showList);
  $$("[data-close-modal]", modal).forEach(element => element.addEventListener("click", closeModal));

  document.addEventListener("keydown", event => {
    if (!modal?.classList.contains("is-open")) return;
    if (event.key === "Escape") closeModal();
    if (event.key === "Tab") {
      const focusable = $$('button:not([disabled]), a[href]:not([hidden])', panel)
        .filter(element => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });

  // Back-to-top control
  const backTop = $("#backToTop");
  const updateBackTop = () => backTop?.classList.toggle("visible", window.scrollY > 500);
  window.addEventListener("scroll", updateBackTop, { passive: true });
  updateBackTop();
  backTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Contact form uses the configured Formspree endpoint.
  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");
  const submitButton = $("#submitButton");
  contactForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = "Sending…";
    if (formStatus) formStatus.textContent = "";
    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error("Unable to send message");
      formStatus.textContent = "Thanks! Your message has been sent.";
      contactForm.reset();
    } catch (error) {
      formStatus.textContent = "Message could not be sent. Please email me directly.";
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
})();
