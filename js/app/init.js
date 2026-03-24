/* App initialization and event wiring (plain script; call initApp() after main app defines go, routes, etc.) */
window.initApp = function () {
  // Nav links
  document.querySelectorAll(SEL.navLinks).forEach(a => {
    a.onclick = (e) => { e.preventDefault(); go(a.dataset.route); };
  });
  go(SEL.routeEntry);

  // Result step (Step G): certification link, invoice buttons, primary/secondary actions, confirm modal
  const certLink = document.getElementById(SEL.gCertLink);
  if (certLink) {
    certLink.onclick = () => {
      go(SEL.routeVerify);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }
  const invDl = document.getElementById(SEL.gInvDl2);
  const invMail = document.getElementById(SEL.gInvMail2);
  if (invDl) invDl.onclick = () => downloadInvoicePDF();
  if (invMail) invMail.onclick = () => sendInvoiceByEmail();
  const btnAgain = document.getElementById(SEL.gPrimaryBtn);
  const btnClose = document.getElementById(SEL.gSecondaryBtn);
  if (btnAgain) {
    btnAgain.onclick = () => {
      openGConfirm(
        'Start a new verification?',
        'You will return to route selection. Current on-screen results will remain available only on this page.<br><br><b>Tip:</b> download or email your invoice first if you need it.',
        'Start new verification',
        () => { closeGConfirm(); go(SEL.routeRoute); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      );
    };
  }
  if (btnClose) {
    btnClose.onclick = () => {
      openGConfirm(
        'Leave this verification?',
        'If you leave this page without publishing, this verification and its certification package will be lost.',
        'Leave page',
        () => { closeGConfirm(); window.location.href = './platform.html'; }
      );
    };
  }
  const cCancel = document.getElementById(SEL.gConfirmCancel);
  const cOk = document.getElementById(SEL.gConfirmOk);
  if (cCancel) cCancel.onclick = () => closeGConfirm();
  if (cOk) cOk.onclick = () => { if (typeof _gConfirmAction === 'function') _gConfirmAction(); };
  // Fallback: modal markup appears later in DOM than initApp() call.
  // Delegate once so cancel/ok always work even if direct binding above misses.
  if ((!cCancel || !cOk) && !window.__gConfirmDelegated) {
    window.__gConfirmDelegated = true;
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!target || !target.id) return;
      if (target.id === SEL.gConfirmCancel) {
        closeGConfirm();
      } else if (target.id === SEL.gConfirmOk) {
        if (typeof _gConfirmAction === 'function') _gConfirmAction();
      }
    });
  }

  // Upload step (Step E): preflight, back, proceed, file select/change, change video
  const selectBtn = document.getElementById(SEL.selectFileBtn);
  const input = document.getElementById(SEL.videoFileInput);
  const runBtn = document.getElementById(SEL.runPreflightBtn);
  const backBtn = document.getElementById(SEL.backToPackageBtn);
  const proceedBtn = document.getElementById(SEL.proceedToVerificationBtn);
  const changeBtn = document.getElementById(SEL.changeFileBtn);
  const anotherBtn = document.getElementById(SEL.uploadAnotherBtn);
  if (runBtn) runBtn.onclick = () => runPreflightV11();
  if (backBtn) {
    backBtn.onclick = () => openConfirmGoBack();
  }
  if (proceedBtn) {
    proceedBtn.onclick = () => go(SEL.routePay);
  }
  if (selectBtn && input) {
    selectBtn.onclick = () => input.click();
  }
  if (changeBtn && input) changeBtn.onclick = () => input.click();
  if (input) {
    input.onchange = () => {
      const file = (input.files && input.files[0]) ? input.files[0] : null;
      selectedFile = file;
      state.file = file;
      resetPreflightUI();
      updateFileSummary(file);
      updateUploadButtons(!!file);
      setPreflightReadyUI(!!file);
    };
  }
  if (anotherBtn) {
    anotherBtn.onclick = () => openConfirmChangeVideo();
  }

  // Origin select (Step E, non-owner)
  const sel = document.getElementById(SEL.originSelect);
  if (sel && !sel.__wired) {
    sel.__wired = true;
    sel.addEventListener('change', () => showOriginHintIfNeeded());
  }

  // Payment step (Step F): acknowledge checkbox, back, pay button
  const cb = document.getElementById(SEL.fAcknowledge);
  const back = document.getElementById(SEL.backToUploadBtn);
  const btn = document.getElementById(SEL.payStartBtn);
  if (cb && !cb.__wired) {
    cb.__wired = true;
    cb.onchange = () => {
      if (!btn) return;
      btn.disabled = !cb.checked;
    };
  }
  if (back && !back.__wired) {
    back.__wired = true;
    back.onclick = () => {
      if (state.payment_status === 'confirmed') {
        alert('Payment is already confirmed. To change the video, please start over.');
        return;
      }
      resetStepF();
      go(SEL.routeUpload);
    };
  }
  if (btn && !btn.__wired) {
    btn.__wired = true;
    btn.onclick = () => {
      if (state.payment_status === 'confirmed') startVerificationNow();
      else openPaymentDemo();
    };
  }
};
