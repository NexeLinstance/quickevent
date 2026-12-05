// src/commands/collapse/helper.js
import { diag, formatElement } from '../../core/diagnose.js';

// ------------------------
// ensureWrapper
// ------------------------
export function ensureWrapper(details) {
  let wrapper = details.querySelector(':scope > .qe-collapse-wrapper');
  if (wrapper) return wrapper;

  wrapper = document.createElement('div');
  wrapper.className = 'qe-collapse-wrapper';
  wrapper.style.overflow = 'hidden';
  
  Array.from(details.childNodes).forEach(node => {
    if (node.nodeType === 1 && node.tagName === 'SUMMARY') return;
    wrapper.appendChild(node);
  });
  
  details.appendChild(wrapper);
  diag('debug', 'collapse', `wrapped content in ${formatElement(details)}`);
  return wrapper;
}

// ------------------------
// animateCollapse
// ------------------------
export function animateCollapse(details, action, duration) {
  // ------------------------
  // Lock: already animating
  // ------------------------
  if (details._qeAnimating) {
    diag('debug', 'collapse', `already animating ${formatElement(details)}, ignored`);
    return;
  }

  const wrapper = ensureWrapper(details);
  const isCurrentlyOpen = details.classList.contains('qe-collapse-open');

  // ------------------------
  // Normalize action
  // ------------------------
  if (action === 'open' && isCurrentlyOpen) {
    diag('debug', 'collapse', `${formatElement(details)} is already open, ignored`);
    return;
  }
  if (action === 'close' && !isCurrentlyOpen) {
    diag('debug', 'collapse', `${formatElement(details)} is already closed, ignored`);
    return;
  }
  if (action === 'toggle') {
    action = isCurrentlyOpen ? 'close' : 'open';
  }

  // ------------------------
  // Accordion
  // ------------------------
  if (action === 'open') {
    const summary = details.querySelector('summary');
    const groupValue = summary ? (summary.getAttribute('accordion') || summary.getAttribute('chain')) : null;
    if (groupValue) {
      document.querySelectorAll('details').forEach(otherDetails => {
        if (otherDetails === details) return; 
        const otherSummary = otherDetails.querySelector('summary');
        if (otherSummary && (otherSummary.getAttribute('accordion') === groupValue || otherSummary.getAttribute('chain') === groupValue)) {
          if (otherDetails.classList.contains('qe-collapse-open')) {
            diag('debug', 'collapse', `accordion: closing ${formatElement(otherDetails)} (group "${groupValue}")`);
            animateCollapse(otherDetails, 'close', duration);
          }
        }
      });
    }
  }

  details._qeAnimating = true;
  wrapper.getAnimations().forEach(a => a.cancel());

  diag('debug', 'collapse', `${action} ${formatElement(details)} (${duration}ms)`);

  // ------------------------
  // Open
  // ------------------------
  if (action === 'open') {
    details.open = true; 
    
    wrapper.style.height = 'auto';
    void wrapper.offsetHeight; 
    const targetHeight = wrapper.getBoundingClientRect().height;
    
    wrapper.style.height = '0px';
    void wrapper.offsetHeight;

    const anim = wrapper.animate([
      { height: '0px' },
      { height: `${targetHeight}px` }
    ], {
      duration,
      easing: 'ease',
      fill: 'forwards'
    });

    details.classList.add('qe-collapse-open');

    anim.onfinish = () => {
      wrapper.style.height = ''; 
      anim.cancel();
      details._qeAnimating = false;
    };
  } else {
    // ------------------------
    // Close
    // ------------------------
    const startHeight = wrapper.getBoundingClientRect().height;

    const anim = wrapper.animate([
      { height: `${startHeight}px` },
      { height: '0px' }
    ], {
      duration,
      easing: 'ease',
      fill: 'forwards'
    });

    details.classList.remove('qe-collapse-open');

    anim.onfinish = () => {
      details.open = false;
      wrapper.style.height = '';
      anim.cancel();
      details._qeAnimating = false;
    };
  }
}