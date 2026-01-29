(function () {
  // Prevent double initialization
  if (window.__markdownAnchorLinksInit) return;
  window.__markdownAnchorLinksInit = true;

  const BUTTON_CLASS = 'mal-anchor-btn';
  const PROCESSED_CLASS = 'mal-processed';

  // SVG icons
  const LINK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`;

  const CHECK_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  /**
   * Generate a slug from header text (matches VS Code's markdown preview behavior)
   */
  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')           // Replace spaces with hyphens
      .replace(/[^\w\-]+/g, '')       // Remove non-word chars (except hyphens)
      .replace(/\-\-+/g, '-')         // Replace multiple hyphens with single
      .replace(/^-+/, '')             // Trim hyphens from start
      .replace(/-+$/, '');            // Trim hyphens from end
  }

  /**
   * Add anchor button to a header element
   */
  function addAnchorButton(header) {
    // Skip if already processed
    if (header.classList.contains(PROCESSED_CLASS)) return;
    header.classList.add(PROCESSED_CLASS);

    const button = document.createElement('button');
    button.className = BUTTON_CLASS;
    button.innerHTML = LINK_ICON;
    button.setAttribute('title', 'Copy anchor link');
    button.setAttribute('aria-label', 'Copy anchor link to clipboard');

    button.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Get or generate the anchor ID
      const id = header.id || slugify(header.textContent || '');
      const anchor = `#${id}`;

      try {
        await navigator.clipboard.writeText(anchor);

        // Show success feedback
        button.innerHTML = CHECK_ICON;
        button.setAttribute('title', 'Copied!');
        button.classList.add('mal-copied');

        setTimeout(() => {
          button.innerHTML = LINK_ICON;
          button.setAttribute('title', 'Copy anchor link');
          button.classList.remove('mal-copied');
        }, 2000);
      } catch (err) {
        button.setAttribute('title', 'Failed to copy');
        setTimeout(() => {
          button.setAttribute('title', 'Copy anchor link');
        }, 2000);
      }
    });

    header.appendChild(button);
  }

  /**
   * Process all headers in the document
   */
  function processAllHeaders() {
    const headers = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    headers.forEach(addAnchorButton);
  }

  // Initial processing
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processAllHeaders);
  } else {
    processAllHeaders();
  }

  // Watch for dynamic content (preview updates)
  const observer = new MutationObserver((mutations) => {
    let shouldProcess = false;
    for (const mutation of mutations) {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        shouldProcess = true;
        break;
      }
    }
    if (shouldProcess) {
      processAllHeaders();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
