'use strict';

// sort

const table = document.querySelector('table');
const headerRow = table.querySelector('thead tr');
const tbody = table.querySelector('tbody');

function getCellValue(row, columnIndex) {
  const cell = row.children[columnIndex];

  return cell ? cell.textContent.trim() : '';
}

function normalizeSalary(salary) {
  if (!salary) {
    return 0;
  }

  const cleaned = String(salary).replace(/[^0-9.-]/g, '');
  const number = Number(cleaned);

  return Number.isFinite(number) ? number : 0;
}

function compareValuesASC(a, b, columnIndex) {
  if (columnIndex === 3) {
    return Number(a) - Number(b);
  }

  if (columnIndex === 4) {
    return normalizeSalary(a) - normalizeSalary(b);
  }

  return a.localeCompare(b);
}

function compareValuesDESC(a, b, columnIndex) {
  if (columnIndex === 3) {
    return Number(b) - Number(a);
  }

  if (columnIndex === 4) {
    return normalizeSalary(b) - normalizeSalary(a);
  }

  return b.localeCompare(a);
}

let clickCount = 0;

function sortTAbleByColumn(columnIndex, count) {
  if (!tbody) {
    return;
  }

  const rows = Array.from(tbody.querySelectorAll('tr'));

  rows.sort((a, b) => {
    const valA = getCellValue(a, columnIndex);
    const valB = getCellValue(b, columnIndex);

    if (clickCount % 2 !== 0) {
      return compareValuesASC(valA, valB, columnIndex);
    } else {
      return compareValuesDESC(valA, valB, columnIndex);
    }
  });

  tbody.append(...rows);
}

let previousIndex = 0;

headerRow?.addEventListener('click', (e) => {
  const cell = e.target.closest('th');

  if (!cell) {
    return;
  }

  const headerElements = [...headerRow.children];
  const index = headerElements.indexOf(cell);

  if (index !== -1) {
    clickCount = previousIndex === index ? clickCount + 1 : 1;
    previousIndex = index;
    sortTAbleByColumn(index, clickCount);
  }
});

// active

table.addEventListener('click', (e) => {
  const activeRow = table.querySelector('.active');
  const target = e.target.closest('tr');

  activeRow?.classList.remove('active');

  if (!target || headerRow.contains(target)) {
    return;
  }

  target.classList.add('active');
});

// add form

const offices = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];
const form = document.createElement('form');

form.className = 'new-employee-form';
form.noValidate = true;

const createLabledField = (labelText, fieldElement) => {
  const label = document.createElement('label');

  label.textContent = `${labelText}`;
  label.append(fieldElement);

  return label;
};

const createInput = (nameI, type, qa) => {
  const input = document.createElement('input');

  input.name = nameI;
  input.type = type;
  input.dataset.qa = qa;
  input.required = true;

  return input;
};

const nameInput = createInput('name', 'text', 'name');
const positionInput = createInput('position', 'text', 'position');
const ageInput = createInput('age', 'number', 'age');
const salaryInput = createInput('salary', 'number', 'salary');

const officeSelect = document.createElement('select');

officeSelect.name = 'office';
officeSelect.dataset.qa = 'office';
officeSelect.required = true;

offices.forEach((city) => {
  const option = document.createElement('option');

  option.value = city;
  option.textContent = city;
  officeSelect.append(option);
});

const submitButton = document.createElement('button');

submitButton.type = 'submit';
submitButton.textContent = 'Save to table';

form.append(
  createLabledField('Name', nameInput),
  createLabledField('Position', positionInput),
  createLabledField('Office', officeSelect),
  createLabledField('Age', ageInput),
  createLabledField('Salary', salaryInput),
  submitButton,
);

table.after(form);

const formatSalary = (value) => {
  const numericSalary = Number(value);

  return `$${numericSalary.toLocaleString('en-US')}`;
};

// notifications

const pushNotification = (posTop, posRight, title, description, type) => {
  const notification = document.createElement('div');
  const thisTitle = document.createElement('h2');
  const thisDescription = document.createElement('p');

  notification.className = `notification ${type}`;
  notification.dataset.qa = 'notification';
  notification.style.top = `${posTop}px`;
  notification.style.right = `${posRight}px`;

  thisTitle.className = 'title';
  thisTitle.textContent = title;
  thisDescription.textContent = description;

  notification.append(thisTitle, thisDescription);
  document.body.append(notification);

  setTimeout(() => {
    notification.remove();
  }, 2000);
};

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const trimmedName = nameInput.value.trim();
  const trimmedPosition = positionInput.value.trim();
  const trimmedSalary = salaryInput.value.trim();
  const age = Number(ageInput.value);

  if (trimmedName.length < 4) {
    pushNotification(
      10,
      10,
      'Validation error',
      'Name must be at least 4 characters long',
      'error',
    );

    return;
  }

  if (!trimmedPosition) {
    pushNotification(
      10,
      10,
      'Validation error',
      'Position is required',
      'error',
    );

    return;
  }

  if (Number.isNaN(age) || age < 18 || age > 90) {
    pushNotification(
      10,
      10,
      'Validation error',
      'Age must be between 18 and 90',
      'error',
    );

    return;
  }

  if (!trimmedSalary || Number.isNaN(Number(trimmedSalary))) {
    pushNotification(10, 10, 'Validation error', 'Salary is required', 'error');

    return;
  }

  const row = document.createElement('tr');
  const values = [
    trimmedName,
    trimmedPosition,
    officeSelect.value,
    String(age),
    formatSalary(salaryInput.value),
  ];

  values.forEach((text) => {
    const cell = document.createElement('td');

    cell.textContent = text;
    row.append(cell);
  });

  tbody.append(row);
  form.reset();

  pushNotification(
    10,
    10,
    'Success',
    'New employee has been added to the table',
    'success',
  );
});

// editing cells

let activeEditor = null;

function finishEditing(cell, input, initialValue, shouldSave) {
  if (!activeEditor || activeEditor.input !== input) {
    return;
  }

  activeEditor = null;

  const nextValue = shouldSave ? input.value.trim() : initialValue;
  const finalText = nextValue === '' ? initialValue : nextValue;

  cell.textContent = finalText;
  input.remove();
}

tbody?.addEventListener('dblclick', (e) => {
  const cell = e.target.closest('td');

  if (!cell || cell.querySelector('input.cell-input')) {
    return;
  }

  if (activeEditor) {
    finishEditing(
      activeEditor.cell,
      activeEditor.input,
      activeEditor.initialValue,
      true,
    );
  }

  const initialValue = cell.textContent;
  const input = document.createElement('input');

  input.type = 'text';
  input.className = 'cell-input';
  input.value = initialValue;

  cell.textContent = '';
  cell.append(input);
  input.focus();

  activeEditor = {
    cell,
    input,
    initialValue,
  };

  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      finishEditing(cell, input, initialValue, true);
    } else if (ev.key === 'Escape') {
      finishEditing(cell, input, initialValue, false);
    }
  });

  input.addEventListener('blur', () => {
    finishEditing(cell, input, initialValue, true);
  });
});
