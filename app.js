function switchMain(panel, el) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + panel).classList.add('active');
  if (el) {
    el.classList.add('active');
  }
}

function switchPublicTab(tab, el) {
  document.querySelectorAll('#panel-public .section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('pub-' + tab).classList.add('active');
  if (el) {
    el.classList.add('active');
  }
  if (tab === 'report') {
    syncStepperToActiveStep();
  }
}

function goStep(from, to) {
  if (!isStepValid(from)) {
    showStepError(from);
    updateNextButtonState(from);
    return;
  }

  hideStepError(from);
  document.getElementById(from).classList.remove('active');
  document.getElementById(to).classList.add('active');
  setReportStepper(to);
}

function selectReportType(el) {
  document.querySelectorAll('.report-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  updateNextButtonState('step1');
  hideStepError('step1');
}

function selectCat(el) {
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  updateNextButtonState('step2');
  hideStepError('step2');
}

function submitReport() {
  document.getElementById('step5').classList.remove('active');
  document.getElementById('step-success').classList.add('active');
  setReportStepper('step5');
}

function showTrackResult() {
  const input = document.getElementById('track-code');
  const error = document.getElementById('track-error');
  const result = document.getElementById('track-result');
  if (!input || !error || !result) {
    return;
  }

  const value = input.value.trim().toUpperCase();
  input.value = value;

  if (!CRC_PATTERN.test(value)) {
    error.textContent = 'Enter a valid Case Reference Code like NCMP-2026-08741.';
    error.style.display = 'block';
    result.style.display = 'none';
    return;
  }

  error.textContent = '';
  error.style.display = 'none';
  result.style.display = 'block';
}

function switchCmsSection(section, el) {
  document.querySelectorAll('.cms-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  document.getElementById('cms-' + section).classList.add('active');
  if (el) {
    el.classList.add('active');
  }
  closeCaseDetail();
}

function openCaseDetail() {
  document.getElementById('case-list-view').style.display = 'none';
  document.getElementById('case-detail-view').style.display = 'block';
}

function closeCaseDetail() {
  if (document.getElementById('case-list-view')) {
    document.getElementById('case-list-view').style.display = 'block';
    document.getElementById('case-detail-view').style.display = 'none';
  }
}

const REPORT_STEPS = ['step1', 'step2', 'step3', 'step4', 'step5'];
const CRC_PATTERN = /^NCMP-\d{4}-\d{5}$/;
const STEP_ERROR_MESSAGES = {
  step1: 'Select a report type to continue.',
  step2: 'Select an incident category to continue.',
  step3: 'Complete all required fields to continue.'
};

function isStepValid(stepId) {
  if (stepId === 'step1') {
    return Boolean(document.querySelector('#step1 .report-card.selected'));
  }
  if (stepId === 'step2') {
    return Boolean(document.querySelector('#step2 .cat-card.selected'));
  }
  if (stepId === 'step3') {
    const requiredFields = document.querySelectorAll('#step3 [data-required="true"]');
    return Array.from(requiredFields).every(field => field.value.trim() !== '');
  }
  return true;
}

function updateNextButtonState(stepId) {
  const button = document.querySelector(`.step-next[data-step-next="${stepId}"]`);
  if (!button) {
    return;
  }
  button.disabled = !isStepValid(stepId);
}

function showStepError(stepId) {
  const error = document.getElementById(`${stepId}-error`);
  if (!error) {
    return;
  }
  error.textContent = STEP_ERROR_MESSAGES[stepId] || 'Please complete the required fields.';
  error.style.display = 'block';
}

function hideStepError(stepId) {
  const error = document.getElementById(`${stepId}-error`);
  if (!error) {
    return;
  }
  error.textContent = '';
  error.style.display = 'none';
}

function setReportStepper(activeStepId) {
  const activeIndex = REPORT_STEPS.indexOf(activeStepId);
  if (activeIndex === -1) {
    return;
  }

  document.querySelectorAll('.stepper').forEach(stepper => {
    const steps = stepper.querySelectorAll('.step');
    const lines = stepper.querySelectorAll('.step-line');

    steps.forEach((stepEl, index) => {
      stepEl.classList.remove('done', 'active', 'future');
      if (index < activeIndex) {
        stepEl.classList.add('done');
      } else if (index === activeIndex) {
        stepEl.classList.add('active');
      } else {
        stepEl.classList.add('future');
      }
    });

    lines.forEach((lineEl, index) => {
      lineEl.classList.toggle('done', index < activeIndex);
    });
  });
}

function syncStepperToActiveStep() {
  const activeStep = REPORT_STEPS.find(stepId => {
    const stepEl = document.getElementById(stepId);
    return stepEl && stepEl.classList.contains('active');
  });

  if (activeStep) {
    setReportStepper(activeStep);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const trackInput = document.getElementById('track-code');
  const trackError = document.getElementById('track-error');
  const requiredFields = document.querySelectorAll('#step3 [data-required="true"]');

  if (trackInput) {
    trackInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        showTrackResult();
      }
    });

    trackInput.addEventListener('input', () => {
      if (trackError) {
        trackError.textContent = '';
        trackError.style.display = 'none';
      }
    });
  }

  requiredFields.forEach(field => {
    field.addEventListener('input', () => {
      updateNextButtonState('step3');
      hideStepError('step3');
    });
    field.addEventListener('change', () => {
      updateNextButtonState('step3');
      hideStepError('step3');
    });
  });

  updateNextButtonState('step1');
  updateNextButtonState('step2');
  updateNextButtonState('step3');

  syncStepperToActiveStep();
});
