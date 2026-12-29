(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const initializePortfolio = () => {
    const header = document.querySelector(".site-header");
    const menuToggle = document.getElementById("menu-toggle");
    const navigation = document.getElementById("primary-navigation");
    const navLinks = Array.from(
      document.querySelectorAll('.primary-navigation a[href^="#"]'),
    );

    if (menuToggle && navigation) {
      const desktopLayout = window.matchMedia("(min-width: 800px)");

      const setMenuOpen = (isOpen, returnFocus = false) => {
        const shouldOpen = isOpen && !desktopLayout.matches;
        menuToggle.setAttribute("aria-expanded", String(shouldOpen));
        menuToggle.setAttribute(
          "aria-label",
          shouldOpen ? "Close navigation" : "Open navigation",
        );
        navigation.classList.toggle("is-open", shouldOpen);
        document.body.classList.toggle("menu-open", shouldOpen);

        if (returnFocus) menuToggle.focus();
      };

      menuToggle.addEventListener("click", () => {
        setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
      });

      navigation.addEventListener("click", (event) => {
        if (event.target.closest("a[href]")) setMenuOpen(false);
      });

      document.addEventListener("keydown", (event) => {
        if (
          event.key === "Escape" &&
          menuToggle.getAttribute("aria-expanded") === "true"
        ) {
          event.preventDefault();
          setMenuOpen(false, true);
        }
      });

      document.addEventListener("click", (event) => {
        if (
          !navigation.contains(event.target) &&
          !menuToggle.contains(event.target)
        ) {
          setMenuOpen(false);
        }
      });

      const resetMenuForLayout = () => setMenuOpen(false);
      if (desktopLayout.addEventListener) {
        desktopLayout.addEventListener("change", resetMenuForLayout);
      } else {
        desktopLayout.addListener(resetMenuForLayout);
      }

      setMenuOpen(false);
    }

    const filterButtons = Array.from(
      document.querySelectorAll("[data-project-filter]"),
    );
    const projects = Array.from(
      document.querySelectorAll(".project-card[data-category]"),
    );
    const projectCount = document.getElementById("project-count");
    const allProjectCount = document.getElementById("all-project-count");
    if (allProjectCount) allProjectCount.textContent = String(projects.length);

    if (filterButtons.length && projects.length) {
      const filterProjects = (category) => {
        let visibleCount = 0;

        projects.forEach((project) => {
          const isVisible =
            category === "all" || project.dataset.category === category;
          project.hidden = !isVisible;
          if (isVisible) visibleCount += 1;
        });

        filterButtons.forEach((button) => {
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.projectFilter === category),
          );
        });

        if (projectCount) {
          projectCount.textContent = `${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
        }
      };

      filterButtons.forEach((button) => {
        button.addEventListener("click", () =>
          filterProjects(button.dataset.projectFilter),
        );
      });

      filterProjects("all");
    }

    const setActiveSection = (sectionId) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${sectionId}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const sections = navLinks
      .map((link) =>
        document.getElementById(link.getAttribute("href").slice(1)),
      )
      .filter(Boolean);
    // Keep the contact section in scroll tracking when the CTA is a phone link.
    const contactSection = document.getElementById("interests");
    if (contactSection && !sections.includes(contactSection))
      sections.push(contactSection);

    if (sections.length) {
      const updateFromHash = () => {
        const matchingSection = sections.find(
          (section) => `#${section.id}` === window.location.hash,
        );
        if (matchingSection) setActiveSection(matchingSection.id);
      };

      setActiveSection(sections[0].id);
      updateFromHash();
      window.addEventListener("hashchange", updateFromHash);
    }

    // Position checks also cover the short final section, which cannot always
    // reach the top of the viewport when the page is scrolled to the bottom.
    const updateFromPosition = () => {
      if (!sections.length) return;
      const activationLine = Math.max(
        (header?.getBoundingClientRect().height || 90) + 20,
        window.innerHeight * 0.32,
      );
      let activeSection = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= activationLine) {
          activeSection = section;
        }
      });
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4
      ) {
        activeSection = sections[sections.length - 1];
      }
      setActiveSection(activeSection.id);
    };

    if (header || sections.length) {
      let scrollUpdatePending = false;
      const updateHeader = () => {
        header?.classList.toggle("is-scrolled", window.scrollY > 16);
        updateFromPosition();
        scrollUpdatePending = false;
      };
      const scheduleUpdate = () => {
        if (!scrollUpdatePending) {
          scrollUpdatePending = true;
          window.requestAnimationFrame(updateHeader);
        }
      };
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", scheduleUpdate);

      updateHeader();
    }

    const copyrightYear = document.getElementById("copyright-year");
    if (copyrightYear)
      copyrightYear.textContent = String(new Date().getFullYear());
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePortfolio, {
      once: true,
    });
  } else {
    initializePortfolio();
  }
})();
