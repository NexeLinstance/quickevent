// src/commands/modal/showModal.js
import { ANIMATIONS, applyReset, getState, setState, closeModal } from './modalHelper.js';

function unbindAutoHide(el) {
  if (el.__qeClickHandler) {
    el.removeEventListener('click', el.__qeClickHandler);
    delete el.__qeClickHandler;
  }
  if (el.__qeCancelHandler) {
    el.removeEventListener('cancel', el.__qeCancelHandler);
    delete el.__qeCancelHandler;
  }
}

export default {
  name: 'showModal',
  kind: 'effect',
  blocking: false,
  capabilities: ['dom.modal'],
  schema: ['selector', 'object?', 'boolean?', 'number?', 'number?', 'string?'],
  run(ctx, [selector, backdropStyle = {}, autoHide = true, delay = 0, duration = 300, type = 'fade']) {
    const els = ctx.dom.query(selector);
    if (!els.length) throw new Error(`showModal: "${selector}" not found`);

    els.forEach((el) => {
      if (!(el instanceof HTMLDialogElement)) return;

      if (el._qeAnimating) return;

      const state = getState(el);
      if (state === 'opening' || (el.open && state === 'open')) return;

      el._qeAnimating = true;

      const bg = backdropStyle.backgroundColor ?? 'rgba(0,0,0,0.5)';
      const filter = backdropStyle.filter ?? 'none';
      el._qeBackdropStyle = { bg, filter };

      const preset = ANIMATIONS[type] || ANIMATIONS.none;

      if (state === 'closing') {
        if (el.__qeBackdropTimer) {
          clearTimeout(el.__qeBackdropTimer);
          delete el.__qeBackdropTimer;
        }

        setState(el, 'opening');
        if (el._qeFadeAnim) el._qeFadeAnim.cancel();
        if (el._qeBackdropAnim) el._qeBackdropAnim.cancel();
        el._qeFadeAnim = null;
        el._qeBackdropAnim = null;

        const startClosingToOpening = () => {
          if (getState(el) !== 'opening') return Promise.resolve();
          
          if (preset.in) {
            el._qeFadeAnim = el.animate([{}, preset.in[1]], { duration, fill: 'forwards', easing: 'ease' });
          }
          el._qeBackdropAnim = el.animate([{ opacity: 0 }, { opacity: 1 }], { pseudoElement: '::backdrop', duration, fill: 'forwards', easing: 'ease' });
          
          return Promise.all([
            el._qeFadeAnim ? el._qeFadeAnim.finished : Promise.resolve(),
            el._qeBackdropAnim.finished
          ]);
        };

        let animPromise;
        if (delay > 0) {
          animPromise = new Promise(resolve => {
            el.__qeBackdropTimer = setTimeout(() => {
              startClosingToOpening().then(resolve).catch(resolve);
            }, delay);
          });
        } else {
          animPromise = startClosingToOpening();
        }

        animPromise.then(() => {
          if (getState(el) === 'opening') setState(el, 'open');
          el._qeAnimating = false;
        }).catch(() => {
          el._qeAnimating = false;
        });
        return;
      }

      applyReset(el);
      el.style.opacity = '0';
      

      el.animate([{}, { 
        backgroundColor: 'transparent', 
        opacity: 0 
      }], { 
        pseudoElement: '::backdrop', 
        duration: 0, 
        fill: 'forwards' 
      });
      
      if (!el.open) el.showModal();
      setState(el, 'opening');

      const startOpening = () => {
        if (getState(el) !== 'opening') return Promise.resolve();

    
        el._qeBackdropAnim = el.animate(
          [
            { backgroundColor: bg, backdropFilter: filter, opacity: 0 }, 
            { backgroundColor: bg, backdropFilter: filter, opacity: 1 }
          ],
          { pseudoElement: '::backdrop', duration, fill: 'forwards', easing: 'ease' }
        );

        if (preset.in) {
          el._qeFadeAnim = el.animate(preset.in, { duration, fill: 'forwards', easing: 'ease' });
        } else {
          el.getAnimations().forEach(a => {
            if (a.effect && a.effect.pseudoElement) return;
            a.cancel();
          });
          el._qeFadeAnim = null;
        }

        return Promise.all([
          el._qeFadeAnim ? el._qeFadeAnim.finished : Promise.resolve(),
          el._qeBackdropAnim.finished
        ]);
      };

      let animPromise;
      if (delay > 0) {
        animPromise = new Promise(resolve => {
          el.__qeBackdropTimer = setTimeout(() => {
            startOpening().then(resolve).catch(resolve);
          }, delay);
        });
      } else {
        animPromise = startOpening();
      }

      animPromise.then(() => {
        if (getState(el) === 'opening') setState(el, 'open');
        el._qeAnimating = false;
      }).catch(() => {
        el._qeAnimating = false;
      });

      unbindAutoHide(el);

      if (autoHide) {
        const clickHandler = (e) => {
          if (el._qeAnimating) return;
          if (e.target === el) {
            closeModal(el, 0, duration, type);
          }
        };
        const cancelHandler = (e) => {
          e.preventDefault();
          if (el._qeAnimating) return;
          closeModal(el, 0, duration, type);
        };
        el.addEventListener('click', clickHandler);
        el.addEventListener('cancel', cancelHandler);
        el.__qeClickHandler = clickHandler;
        el.__qeCancelHandler = cancelHandler;
      } else {
        const cancelHandler = (e) => {
          e.preventDefault();
          if (el._qeAnimating) return;
        };
        el.addEventListener('cancel', cancelHandler);
        el.__qeCancelHandler = cancelHandler;
      }
    });
  },
};