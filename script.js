/* ============================================================
   PORTFOLIO WEBSITE - script.js
   Author: IT Undergraduate Student Portfolio
   Description: Vanilla JavaScript for all interactive features.

   CONTENTS:
   1. Active Navigation Indicator
   2. Hamburger Mobile Menu Toggle
   3. Typing Animation Effect (Hero Section)
   4. Scroll-Triggered Skill Progress Bars
   5. Contact Form Validation
   6. Project Case Study Modal
   ============================================================ */


/* ============================================================
   SECTION 1: ACTIVE NAVIGATION INDICATOR
   ============================================================
   PURPOSE:
     Automatically highlights the link in the navigation bar
     that corresponds to the currently open HTML page.

   KEY CONCEPTS:
     - window.location.pathname  : A built-in browser property
       that gives us the path of the current URL.
       e.g., "/portfolio/about.html"

     - document.querySelectorAll() : Selects ALL elements that
       match a CSS selector. Returns a NodeList (like an array).

     - forEach() : An Array/NodeList method that runs a function
       once for each item in the collection.

     - .includes() : A String method that checks whether one
       string contains another string. Returns true or false.

     - classList.add() : Adds a CSS class to an element.
       This triggers the ".active" styles defined in style.css.
   ============================================================ */

// === DOM Selection ===
// We select all anchor tags (<a>) inside the nav-links container.
// This gives us only the navigation links, not every <a> on the page.
const navLinks = document.querySelectorAll('.nav-links a');

// === Set Active Link Function ===
function setActiveLink() {
  // Get the full URL path of the currently loaded page.
  // e.g., if URL is "http://localhost/portfolio/about.html"
  // then pathname = "/portfolio/about.html"
  const currentPath = window.location.pathname;

  // Loop over every nav link we selected above.
  navLinks.forEach(function(link) {

    // === Remove stale active class ===
    // Always reset first to avoid two links being "active" at once.
    link.classList.remove('active');

    // Get the href attribute value of this particular link.
    // e.g., "about.html" or "index.html"
    const linkHref = link.getAttribute('href');

    // === Match current page to link ===
    // We use .includes() to check if the current path contains the
    // link's href value. This handles sub-directory URLs gracefully.
    // Special case: if linkHref is "index.html", also match the root "/".
    const isHomePage =
      (linkHref === 'index.html') &&
      (currentPath.endsWith('/') || currentPath.endsWith('index.html'));

    const isCurrentPage =
      currentPath.includes(linkHref) || isHomePage;

    // === Apply active class ===
    if (isCurrentPage) {
      // classList.add('active') adds the CSS class "active" to the element.
      // The CSS file styles .nav-links a.active with a cyan underline.
      link.classList.add('active');
    }
  });
}

// Run once immediately when the script loads.
setActiveLink();


/* ============================================================
   SECTION 2: HAMBURGER MOBILE MENU TOGGLE
   ============================================================
   PURPOSE:
     On small (mobile) screens, the nav links are hidden off-screen.
     Clicking the hamburger icon slides them into view.

   KEY CONCEPTS:
     - querySelector()   : Selects the FIRST element matching
       a CSS selector. Returns a single element (or null).

     - addEventListener() : Attaches a function to run when a
       specific event happens on an element.
       Syntax: element.addEventListener('event', callbackFn)

     - classList.toggle() : Adds the class if absent, removes it
       if present. Perfect for on/off states.

     - Event type 'click' : Fires when the user clicks an element.
   ============================================================ */

// Select the hamburger <button> element with class "nav-toggle"
const navToggleBtn = document.querySelector('.nav-toggle');

// Select the <ul> that holds all navigation links
const navLinksContainer = document.querySelector('.nav-links');

// Only attach the listener if the hamburger button exists on this page.
// (It will always exist since it's in the shared nav, but this is good practice.)
if (navToggleBtn) {
  // Listen for a "click" event on the hamburger button.
  navToggleBtn.addEventListener('click', function() {

    // classList.toggle() on the button itself animates the ☰ → ✕ icon
    // by triggering the CSS rules .nav-toggle.open span:nth-child(n)
    navToggleBtn.classList.toggle('open');

    // classList.toggle() on the links container slides it into view
    // by triggering the CSS rule .nav-links.open { transform: translateY(0) }
    navLinksContainer.classList.toggle('open');
  });

  // Close the menu automatically when the user clicks any nav link.
  // This improves UX on single-page scroll navigation.
  navLinksContainer.addEventListener('click', function(event) {
    // event.target is the element that was actually clicked.
    // We check if it is an <a> tag before acting.
    if (event.target.tagName === 'A') {
      navToggleBtn.classList.remove('open');
      navLinksContainer.classList.remove('open');
    }
  });
}


/* ============================================================
   SECTION 3: TYPING ANIMATION EFFECT
   ============================================================
   PURPOSE:
     Cycles through an array of role strings ("IT Student",
     "Aspiring DevOps Engineer", etc.) and types them character
     by character into a designated <span> element.

   KEY CONCEPTS:
     - getElementById()  : Selects ONE element by its unique id
       attribute. Faster than querySelector for IDs.

     - textContent       : The DOM property that sets/gets the
       plain text content inside an element (safer than innerHTML).

     - setTimeout()      : Schedules a function to run ONCE after
       a delay (in milliseconds).

     - Recursion         : A function that calls itself. Here,
       "typeChar" calls itself repeatedly to simulate typing.
       The recursion stops when the full string is typed, then
       "eraseChar" recursion takes over to delete it.

     - Array index / modulo (%) : roles[currentIndex % roles.length]
       ensures the index wraps back to 0 after the last role.
   ============================================================ */

// === Target Element ===
// getElementById returns the element with id="typed-text" from index.html.
// On other pages this returns null, so we wrap all logic in a null-check.
const typedTextEl = document.getElementById('typed-text');

// Array of strings the animation will cycle through
const roles = [
  'IT Student',
  'Aspiring DevOps Engineer',
  'Tech Enthusiast',
  'Open Source Advocate',
  'Problem Solver'
];

// === State Variables ===
let roleIndex   = 0;  // Which role in the array we are currently typing
let charIndex   = 0;  // Which character within that role we're up to
let isDeleting  = false; // Whether we're currently in the erase phase

// === Typing Speed Configuration (milliseconds) ===
const TYPING_SPEED  = 90;   // Delay between each character typed
const ERASING_SPEED = 50;   // Delay between each character erased (faster = snappier feel)
const PAUSE_AFTER   = 2000; // How long to pause after fully typing a word

// === Main Typing Function ===
function runTypingAnimation() {

  // Guard clause: only run if the target element exists (i.e., only on index.html)
  if (!typedTextEl) return;

  // Get the current full string from the array.
  // The modulo (%) ensures roleIndex wraps: after index 4 it resets to 0.
  const currentRole = roles[roleIndex % roles.length];

  if (isDeleting) {
    // === ERASE PHASE ===
    // Shorten textContent by one character from the end.
    // slice(0, charIndex) returns characters from position 0 up to (not including) charIndex.
    typedTextEl.textContent = currentRole.slice(0, charIndex);

    // Decrement charIndex so the next call removes one more character.
    charIndex--;

    // When all characters are erased (charIndex reaches -1), move to the next word.
    if (charIndex < 0) {
      isDeleting = false;   // Switch back to typing mode
      roleIndex++;          // Advance to the next role in the array
      charIndex = 0;        // Reset character position
    }

    // Schedule the next call with the erase speed.
    setTimeout(runTypingAnimation, ERASING_SPEED);

  } else {
    // === TYPE PHASE ===
    // Show characters up to and including the current position.
    // charIndex + 1 because slice end is exclusive.
    typedTextEl.textContent = currentRole.slice(0, charIndex + 1);

    // Advance the character position for the next call.
    charIndex++;

    // Check if we've finished typing the entire word.
    if (charIndex === currentRole.length) {
      // Pause at the fully typed word, then switch to erasing.
      isDeleting = true;
      setTimeout(runTypingAnimation, PAUSE_AFTER);

    } else {
      // Otherwise, continue typing with the normal speed.
      setTimeout(runTypingAnimation, TYPING_SPEED);
    }
  }
}

// Kick off the typing animation.
// Only starts if typedTextEl is not null (i.e., we're on index.html).
if (typedTextEl) {
  runTypingAnimation();
}


/* ============================================================
   SECTION 4: SCROLL-TRIGGERED SKILL PROGRESS BARS
   ============================================================
   PURPOSE:
     The skill progress bars start at 0%. When the user scrolls
     down so that the skills section enters the viewport, each bar
     animates to its target percentage (stored in the HTML via
     a data-* attribute).

   KEY CONCEPTS:
     - IntersectionObserver API : A modern, performance-friendly
       browser API that watches elements and fires a callback
       when they enter or exit the visible viewport. Much better
       than listening to the "scroll" event manually.

     - data-* attributes : Custom HTML attributes (e.g., data-width="85").
       Retrieved in JS via element.dataset.width.

     - style.width : Setting an inline CSS width property directly.
       This overrides the initial width:0 set in style.css, and the
       CSS transition animates the change smoothly.

     - observer.unobserve() : Stops watching an element. We call
       this after triggering the animation so it only fires once.
   ============================================================ */

// Select all progress bar fill elements from the DOM.
// querySelectorAll returns a NodeList of every element with class "progress-fill".
const progressBars = document.querySelectorAll('.progress-fill');

// Only set up the observer if there are progress bars on this page.
if (progressBars.length > 0) {

  // === Create the IntersectionObserver ===
  // The callback function receives an array of "entries" - one per observed element.
  const skillsObserver = new IntersectionObserver(function(entries) {

    entries.forEach(function(entry) {

      // entry.isIntersecting is true when the element is visible in the viewport.
      if (entry.isIntersecting) {

        // === Retrieve target width from data attribute ===
        // If HTML is: <div class="progress-fill" data-width="85">
        // Then: entry.target.dataset.width === "85"
        const targetWidth = entry.target.dataset.width;

        // === Trigger CSS Transition ===
        // Setting style.width changes the inline style, which overrides the CSS width:0.
        // The CSS `transition: width 1.2s` property in style.css animates this change.
        entry.target.style.width = targetWidth + '%';

        // === Stop Observing ===
        // After firing once, we stop watching this element.
        // This ensures the animation only plays once, not every time you scroll back.
        skillsObserver.unobserve(entry.target);
      }
    });

  }, {
    // === Observer Options ===
    // threshold: 0.2 means the callback fires when 20% of the element is visible.
    // This creates a natural feel - animation starts just as the section comes into view.
    threshold: 0.2
  });

  // === Start Observing ===
  // We must call observer.observe() for each element we want to watch.
  progressBars.forEach(function(bar) {
    skillsObserver.observe(bar);
  });
}


/* ============================================================
   SECTION 5: CONTACT FORM VALIDATION
   ============================================================
   PURPOSE:
     Before the form can be submitted, JS checks that all fields
     are filled in. If any are empty, it prevents submission,
     highlights the bad fields with a red border, and shows
     an error message above the form.

   KEY CONCEPTS:
     - getElementById()    : Selects the form and message elements by ID.

     - addEventListener('submit', fn) : Listens for the form's
       submit event, which fires when the user clicks the submit
       button or presses Enter inside the form.

     - event.preventDefault() : Cancels the browser's default
       form submission behaviour. Without this, the page would
       reload immediately and we couldn't show error messages.

     - .value.trim()       : .value gets the current text in an
       input field. .trim() removes leading/trailing whitespace,
       so a field containing only spaces is treated as empty.

     - classList.add/remove('invalid') : Toggles the red-border
       CSS class defined in style.css as .form-group input.invalid

     - classList.add/remove('visible') : Shows/hides the error
       message elements (they use display:none / display:block).

     - Regular Expression (RegEx) for email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
       This pattern checks the email has: text, @, text, dot, text.
   ============================================================ */

// === Select form elements ===
// Returns null if not on contact.html, so guard with a null-check below.
const contactForm    = document.getElementById('contact-form');
const formErrorMsg   = document.getElementById('form-error-msg');
const formSuccessMsg = document.getElementById('form-success-msg');

// === Email Validation Regular Expression ===
// This RegEx tests whether a string looks like a valid email address.
// ^ = start of string, $ = end of string.
// [^\s@]+ = one or more characters that are NOT whitespace or @
// @ = literal @ character
// \. = literal dot (backslash escapes the special meaning of dot in RegEx)
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// === Helper: Validate a single field ===
// This function accepts an input element and a test condition (boolean).
// It adds/removes the "invalid" class and shows/hides the field-level error.
function validateField(inputEl, isValid) {

  // Select the sibling .field-error <small> element within the same .form-group
  // parentElement goes up one level in the DOM tree to the .form-group div.
  const errorEl = inputEl.parentElement.querySelector('.field-error');

  if (isValid) {
    // Field passes: remove the red border class and hide the field error
    inputEl.classList.remove('invalid');
    if (errorEl) errorEl.classList.remove('visible');
  } else {
    // Field fails: add the red border class and show the field error
    inputEl.classList.add('invalid');
    if (errorEl) errorEl.classList.add('visible');
  }

  return isValid; // Return the result so we can track overall form validity
}

if (contactForm) {

  // === Attach submit event listener to the form ===
  contactForm.addEventListener('submit', function(event) {

    // ALWAYS call preventDefault() first to stop the default page reload.
    event.preventDefault();

    // === Retrieve individual field elements by their ID ===
    const nameInput    = document.getElementById('name');
    const emailInput   = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');

    // === Read and trim field values ===
    // .value gets what the user typed; .trim() strips surrounding spaces.
    const nameVal    = nameInput.value.trim();
    const emailVal   = emailInput.value.trim();
    const subjectVal = subjectInput.value.trim();
    const messageVal = messageInput.value.trim();

    // === Run validation on each field ===
    // validateField() returns true (valid) or false (invalid).
    // We store results in variables and use && (AND) at the end.
    const nameValid    = validateField(nameInput,    nameVal.length >= 2);
    const emailValid   = validateField(emailInput,   emailRegex.test(emailVal));
    const subjectValid = validateField(subjectInput, subjectVal.length >= 3);
    const messageValid = validateField(messageInput, messageVal.length >= 10);

    // === Overall form validity check ===
    // Using && (logical AND): ALL conditions must be true for the form to pass.
    const formIsValid = nameValid && emailValid && subjectValid && messageValid;

    if (!formIsValid) {
      // === Show error banner ===
      // Adding class "visible" triggers the CSS display:block rule.
      formErrorMsg.classList.add('visible');
      formSuccessMsg.classList.remove('visible');

      // Scroll to the top of the form so the user sees the error message.
      // scrollIntoView() is a built-in DOM method for smooth scrolling.
      formErrorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });

    } else {
      // === All fields valid: hide error, show success ===
      formErrorMsg.classList.remove('visible');
      formSuccessMsg.classList.add('visible');

      // Reset the form fields back to empty after successful validation.
      // contactForm.reset() is a built-in HTMLFormElement method.
      contactForm.reset();

      // Hide success message after 5 seconds (5000ms).
      setTimeout(function() {
        formSuccessMsg.classList.remove('visible');
      }, 5000);
    }
  });

  // === Live Validation: Clear errors as user types ===
  // By listening to the 'input' event on the form container, we catch
  // typing events from ALL form fields (event bubbling / delegation).
  contactForm.addEventListener('input', function(event) {

    // event.target is the specific field the user is currently typing in.
    const target = event.target;

    // Re-run validation live so errors clear as soon as the field becomes valid.
    if (target.id === 'name') {
      validateField(target, target.value.trim().length >= 2);
    } else if (target.id === 'email') {
      validateField(target, emailRegex.test(target.value.trim()));
    } else if (target.id === 'subject') {
      validateField(target, target.value.trim().length >= 3);
    } else if (target.id === 'message') {
      validateField(target, target.value.trim().length >= 10);
    }
  });
}


/* ============================================================
   SECTION 6: PROJECT CASE STUDY MODAL
   ============================================================
   PURPOSE:
     Clicking "View Case Study" on a project card opens a modal
     overlay with more detailed information about that project.

   KEY CONCEPTS:
     - data-* attributes  : We store all the modal content in
       HTML data attributes on each card button (data-title,
       data-desc, data-tech). This keeps all content in HTML
       and keeps JS generic / reusable.

     - Event Delegation   : Instead of attaching a click listener
       to EVERY button (which is inefficient), we attach ONE
       listener to the parent container. When any child is clicked,
       the event "bubbles up" to the parent, and we use
       event.target.closest() to identify which button was clicked.

     - closest()          : Traverses up the DOM tree from the
       clicked element, looking for the nearest ancestor (or self)
       that matches the given CSS selector. Returns null if none found.

     - innerHTML          : Unlike textContent, innerHTML can set
       HTML markup (like <span> tags for styled tech chips).
   ============================================================ */

// Select the modal overlay container and its inner box
const modalOverlay  = document.getElementById('modal-overlay');
const modalBox      = document.querySelector('.modal-box');
const modalCloseBtn = document.querySelector('.modal-close');

// Select the specific content slots inside the modal
const modalLabelEl  = document.getElementById('modal-label');
const modalTitleEl  = document.getElementById('modal-title');
const modalBodyEl   = document.getElementById('modal-body');
const modalTechEl   = document.getElementById('modal-tech');

// Select the projects grid container for event delegation
const projectsGrid = document.querySelector('.projects-grid');

// === Function: Open the modal with dynamic content ===
function openModal(data) {
  // Populate the modal with data from the clicked card's data-* attributes
  if (modalLabelEl)  modalLabelEl.textContent  = data.label   || 'Case Study';
  if (modalTitleEl)  modalTitleEl.textContent  = data.title   || '';
  if (modalBodyEl)   modalBodyEl.innerHTML     = data.desc    || '';

  // Build tech tag chips from a comma-separated tech string
  // e.g., "HTML,CSS,JavaScript" → three <span class="tag"> elements
  if (modalTechEl && data.tech) {
    const techArray = data.tech.split(',');
    modalTechEl.innerHTML = techArray
      .map(function(t) { return '<span class="tag">' + t.trim() + '</span>'; })
      .join('');
  }

  // Show the modal by adding the "open" class, which triggers the CSS fade-in
  if (modalOverlay) {
    modalOverlay.classList.add('open');
    // Prevent background page from scrolling while modal is open
    document.body.style.overflow = 'hidden';
  }
}

// === Function: Close the modal ===
function closeModal() {
  if (modalOverlay) {
    modalOverlay.classList.remove('open');
    // Restore scrolling
    document.body.style.overflow = '';
  }
}

// === Attach listeners only if we're on the projects page ===
if (projectsGrid) {

  // === Event Delegation: One listener on the grid parent ===
  projectsGrid.addEventListener('click', function(event) {

    // closest('.btn-card') checks if the clicked element (or its parent)
    // is a button with class "btn-card". Returns the element or null.
    const clickedBtn = event.target.closest('.btn-card');

    if (clickedBtn) {
      // === Extract data from the button's data-* attributes ===
      // The HTML looks like: <button data-title="..." data-desc="..." ...>
      // dataset.title reads the data-title attribute value.
      const modalData = {
        label : clickedBtn.dataset.label,
        title : clickedBtn.dataset.title,
        desc  : clickedBtn.dataset.desc,
        tech  : clickedBtn.dataset.tech
      };

      openModal(modalData);
    }
  });
}

// Close modal when the ✕ button is clicked
if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeModal);
}

// Close modal when clicking outside the modal box (on the dark overlay)
if (modalOverlay) {
  modalOverlay.addEventListener('click', function(event) {
    // Only close if the click was directly on the overlay, not on the box inside it.
    // event.target is the element that was actually clicked.
    // modalOverlay is the outer container.
    if (event.target === modalOverlay) {
      closeModal();
    }
  });
}

// Close modal when pressing the Escape key
document.addEventListener('keydown', function(event) {
  // event.key gives us the name of the pressed key as a string.
  if (event.key === 'Escape' && modalOverlay) {
    closeModal();
  }
});


/* ============================================================
   SECTION 7: NAVBAR SCROLL SHADOW
   ============================================================
   PURPOSE:
     Adds a more prominent shadow to the navbar when the user
     has scrolled down, improving visual separation from content.

   KEY CONCEPTS:
     - window.addEventListener('scroll', fn) : Fires the callback
       every time the user scrolls. Lightweight here since we
       only toggle one class.

     - window.scrollY : The number of pixels the page has been
       scrolled vertically from the top.
   ============================================================ */

const navbar = document.querySelector('.navbar');

if (navbar) {
  window.addEventListener('scroll', function() {
    if (window.scrollY > 20) {
      // Scrolled: make navbar background fully opaque
      navbar.style.backgroundColor = 'rgba(13, 17, 23, 0.98)';
    } else {
      // At top: restore the semi-transparent frosted glass look
      navbar.style.backgroundColor = 'rgba(13, 17, 23, 0.85)';
    }
  });
}
