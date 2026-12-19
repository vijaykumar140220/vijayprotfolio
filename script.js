(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];

  // Footer year
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Mobile navigation ----------
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  function setMenu(open) {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.innerHTML = `<i class="bi ${open ? "bi-x-lg" : "bi-list"}"></i>`;
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () =>
      setMenu(!navLinks.classList.contains("open")),
    );
    $$("a", navLinks).forEach((link) =>
      link.addEventListener("click", () => setMenu(false)),
    );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    // Reset the menu if the window is resized to desktop width
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) setMenu(false);
    });
  }

  // ---------- Highlight the nav link of the section in view ----------
  const sectionLinks = $$('.nav-links a[href^="#"]:not(.nav-contact)');
  if ("IntersectionObserver" in window && sectionLinks.length) {
    const linkById = new Map(
      sectionLinks.map((link) => [link.getAttribute("href").slice(1), link]),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach((link) => {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
          });
          const active = linkById.get(entry.target.id);
          if (active) {
            active.classList.add("active");
            active.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    linkById.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  // ---------- Certificates modal ----------
  const modal = $("#certificationsModal");
  const openButton = $("#openCertifications");

  const certificates = {
    python: { title: "Python Programming", src: "assets/one.png" },
    frontend: { title: "Frontend Development", src: "assets/two.png" },
  };

  if (modal && openButton) {
    const panel = $(".modal-panel", modal);
    const listView = $("#certListView");
    const viewer = $("#certViewer");
    const viewerTitle = $("#certViewerTitle");
    const viewerImage = $("#certViewerImage");
    const originalLink = $("#openOriginalCertificate");
    const missingMessage = $("#certMissing");
    const backButton = $("#backToCertList");
    let lastFocusedElement = null;

    const showList = () => {
      listView.hidden = false;
      viewer.hidden = true;
      panel.scrollTop = 0;
    };

    const openModal = () => {
      lastFocusedElement = document.activeElement;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      showList();
      setTimeout(() => $(".modal-close", modal)?.focus(), 30);
    };

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      viewerImage.removeAttribute("src");
      lastFocusedElement?.focus();
    };

    const showCertificate = (key) => {
      const certificate = certificates[key];
      if (!certificate) return;

      listView.hidden = true;
      viewer.hidden = false;
      viewerTitle.textContent = certificate.title;
      viewerImage.alt = `${certificate.title} certificate`;
      missingMessage.hidden = true;
      viewerImage.hidden = false;
      originalLink.hidden = false;
      originalLink.href = certificate.src;
      panel.scrollTop = 0;

      // Set the error handler BEFORE the src so a missing file is always caught
      viewerImage.onerror = () => {
        viewerImage.hidden = true;
        originalLink.hidden = true;
        missingMessage.hidden = false;
      };
      viewerImage.src = certificate.src;
    };

    openButton.addEventListener("click", openModal);
    $$("[data-certificate]", modal).forEach((button) =>
      button.addEventListener("click", () =>
        showCertificate(button.dataset.certificate),
      ),
    );
    backButton?.addEventListener("click", showList);
    $$("[data-close-modal]", modal).forEach((element) =>
      element.addEventListener("click", closeModal),
    );

    document.addEventListener("keydown", (event) => {
      if (!modal.classList.contains("is-open")) return;
      if (event.key === "Escape") closeModal();
      if (event.key === "Tab") {
        const focusable = $$("button:not([disabled]), a[href]", panel).filter(
          (element) => element.offsetParent !== null,
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ---------- Back-to-top button ----------
  const backTop = $("#backToTop");
  if (backTop) {
    const updateBackTop = () =>
      backTop.classList.toggle("visible", window.scrollY > 500);
    window.addEventListener("scroll", updateBackTop, { passive: true });
    updateBackTop();
    backTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" }),
    );
  }

  // ---------- Contact form (Formspree) ----------
  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");
  const submitButton = $("#submitButton");

  if (contactForm && submitButton && formStatus) {
    const setStatus = (message, isError = false) => {
      formStatus.textContent = message;
      formStatus.classList.toggle("error", isError);
    };

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const originalText = submitButton.innerHTML;
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
      setStatus("");

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Request failed");
        setStatus("Thanks! Your message has been sent.");
        contactForm.reset();
      } catch (error) {
        setStatus(
          "Message could not be sent. Please email me at vk9944836332@gmail.com.",
          true,
        );
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalText;
      }
    });
  }
})();
