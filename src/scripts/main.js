'use strict';

const OFFICES = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];

const table = document.querySelector('table');
const tbody = table.querySelector('tbody');
const headers = table.querySelectorAll('thead th, tfoot th');

let currentSortColumn = null;
let sortDirection = 'asc';
let activeEditingCell = null;

function parseNumericValue(text) {
  const cleaned = text.replace(/[$,\s]/g, '');

  return Number(cleaned);
}

function formatSalary(value) {
  const numeric = Number(value);

  return `$${numeric.toLocaleString('en-US')}`;
}

function compareRows(rowA, rowB, columnIndex, direction) {
  const textA = rowA.children[columnIndex].textContent.trim();
  const textB = rowB.children[columnIndex].textContent.trim();

  const isNumericColumn = columnIndex === 3 || columnIndex === 4;
  let comparison = 0;

  if (isNumericColumn) {
    const numA = parseNumericValue(textA);
    const numB = parseNumericValue(textB);

    if (numA < numB) {
      comparison = -1;
    } else if (numA > numB) {
      comparison = 1;
    }
  } else if (textA < textB) {
    comparison = -1;
  } else if (textA > textB) {
    comparison = 1;
  }

  return direction === 'asc' ? comparison : -comparison;
}

function sortTableByColumn(columnIndex) {
  if (currentSortColumn === columnIndex) {
    sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    currentSortColumn = columnIndex;
    sortDirection = 'asc';
  }

  const rows = Array.from(tbody.querySelectorAll('tr'));

  rows.sort((rowA, rowB) => {
    return compareRows(rowA, rowB, columnIndex, sortDirection);
  });

  tbody.append(...rows);
}

headers.forEach((header, index) => {
  header.addEventListener('click', () => {
    sortTableByColumn(index % 5);
  });
});

tbody.addEventListener('click', (clickEvent) => {
  const clickedRow = clickEvent.target.closest('tr');

  if (!clickedRow || !tbody.contains(clickedRow)) {
    return;
  }

  tbody.querySelectorAll('tr.active').forEach((row) => {
    if (row !== clickedRow) {
      row.classList.remove('active');
    }
  });

  clickedRow.classList.add('active');
});

function showNotification(type, titleText, descriptionText) {
  document.querySelectorAll('.notification').forEach((el) => el.remove());

  const notification = document.createElement('div');

  notification.className = `notification ${type}`;
  notification.setAttribute('data-qa', 'notification');

  const title = document.createElement('strong');

  title.className = 'title';
  title.textContent = titleText;

  const description = document.createElement('p');

  description.textContent = descriptionText;

  notification.append(title, description);
  document.body.append(notification);

  setTimeout(() => {
    notification.remove();
  }, 4000);
}

function createField(labelText, inputElement) {
  const label = document.createElement('label');

  label.textContent = `${labelText}: `;
  label.append(inputElement);

  return label;
}

function createEmployeeForm() {
  const form = document.createElement('form');

  form.className = 'new-employee-form';
  form.noValidate = true;

  const nameInput = document.createElement('input');

  nameInput.name = 'name';
  nameInput.type = 'text';
  nameInput.required = true;
  nameInput.setAttribute('data-qa', 'name');

  const positionInput = document.createElement('input');

  positionInput.name = 'position';
  positionInput.type = 'text';
  positionInput.required = true;
  positionInput.setAttribute('data-qa', 'position');

  const officeSelect = document.createElement('select');

  officeSelect.name = 'office';
  officeSelect.required = true;
  officeSelect.setAttribute('data-qa', 'office');

  OFFICES.forEach((office) => {
    const option = document.createElement('option');

    option.value = office;
    option.textContent = office;
    officeSelect.append(option);
  });

  const ageInput = document.createElement('input');

  ageInput.name = 'age';
  ageInput.type = 'number';
  ageInput.required = true;
  ageInput.setAttribute('data-qa', 'age');

  const salaryInput = document.createElement('input');

  salaryInput.name = 'salary';
  salaryInput.type = 'number';
  salaryInput.required = true;
  salaryInput.setAttribute('data-qa', 'salary');

  const submitButton = document.createElement('button');

  submitButton.type = 'submit';
  submitButton.textContent = 'Save to table';

  form.append(
    createField('Name', nameInput),
    createField('Position', positionInput),
    createField('Office', officeSelect),
    createField('Age', ageInput),
    createField('Salary', salaryInput),
    submitButton,
  );

  form.addEventListener('submit', (submitEvent) => {
    submitEvent.preventDefault();

    const nameValue = nameInput.value.trim();
    const positionValue = positionInput.value.trim();
    const officeValue = officeSelect.value.trim();
    const ageValue = Number(ageInput.value);
    const salaryRaw = salaryInput.value.trim();
    const salaryValue = Number(salaryRaw);

    if (
      !nameValue ||
      !positionValue ||
      !officeValue ||
      ageInput.value.trim() === '' ||
      salaryRaw === ''
    ) {
      showNotification(
        'error',
        'Validation error',
        'Please fill in all required fields before saving.',
      );

      return;
    }

    if (nameValue.length < 4) {
      showNotification(
        'error',
        'Invalid name',
        'Name must contain at least 4 characters.',
      );

      return;
    }

    if (Number.isNaN(ageValue) || ageValue < 18 || ageValue > 90) {
      showNotification(
        'error',
        'Invalid age',
        'Age must be a number between 18 and 90.',
      );

      return;
    }

    if (Number.isNaN(salaryValue) || salaryValue < 0) {
      showNotification(
        'error',
        'Invalid salary',
        'Please enter a valid positive salary.',
      );

      return;
    }

    const newRow = document.createElement('tr');
    const cellsData = [
      nameValue,
      positionValue,
      officeValue,
      String(ageValue),
      formatSalary(salaryValue),
    ];

    cellsData.forEach((value) => {
      const td = document.createElement('td');

      td.textContent = value;
      newRow.append(td);
    });

    tbody.append(newRow);
    form.reset();

    showNotification(
      'success',
      'Employee added',
      `${nameValue} has been successfully added to the table.`,
    );
  });

  document.body.append(form);
}

createEmployeeForm();

tbody.addEventListener('dblclick', (dblClickEvent) => {
  const cell = dblClickEvent.target.closest('td');

  if (!cell || !tbody.contains(cell)) {
    return;
  }

  if (activeEditingCell && activeEditingCell !== cell) {
    const prevInput = activeEditingCell.querySelector('input.cell-input');

    if (prevInput) {
      prevInput.blur();
    }
  }

  if (cell.querySelector('input.cell-input')) {
    return;
  }

  activeEditingCell = cell;

  const originalText = cell.textContent;
  const columnIndex = cell.cellIndex;

  cell.textContent = '';

  const input = document.createElement('input');

  input.type = columnIndex === 3 || columnIndex === 4 ? 'number' : 'text';
  input.className = 'cell-input';

  if (columnIndex === 4) {
    const numericSalary = parseNumericValue(originalText);

    input.value = Number.isNaN(numericSalary) ? '' : String(numericSalary);
  } else {
    input.value = originalText;
  }

  let isFinished = false;

  const finishEditing = (shouldSave) => {
    if (isFinished) {
      return;
    }

    isFinished = true;

    const nextRaw = input.value.trim();
    let finalText = originalText;

    if (shouldSave && nextRaw !== '') {
      if (columnIndex === 4) {
        const numericSalary = Number(nextRaw);

        finalText = Number.isNaN(numericSalary)
          ? originalText
          : formatSalary(numericSalary);
      } else {
        finalText = nextRaw;
      }
    }

    cell.textContent = finalText;

    if (activeEditingCell === cell) {
      activeEditingCell = null;
    }
  };

  input.addEventListener('keydown', (keyEvent) => {
    if (keyEvent.key === 'Enter') {
      keyEvent.preventDefault();
      finishEditing(true);
    } else if (keyEvent.key === 'Escape') {
      keyEvent.preventDefault();
      finishEditing(false);
    }
  });

  input.addEventListener('blur', () => {
    finishEditing(true);
  });

  cell.append(input);
  input.focus();
});
