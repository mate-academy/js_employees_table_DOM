'use strict';

const table = document.querySelector('table');
const headers = table.querySelectorAll('thead th');
const tableBody = table.querySelector('tbody');
let currentColumn = null;
let sortDirection = 'asc';

headers.forEach((header, index) => {
  header.addEventListener('click', () => {
    const rows = table.querySelectorAll('tbody tr');
    const arrayOfRows = Array.from(rows);

    if (currentColumn === index) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortDirection = 'asc';
    }

    currentColumn = index;

    const direction = sortDirection === 'asc' ? 1 : -1;

    arrayOfRows.sort((a, b) => {
      const valueA = a.cells[index].textContent;
      const valueB = b.cells[index].textContent;

      if (index === 3) {
        return (Number(valueA) - Number(valueB)) * direction;
      }

      if (index === 4) {
        const firstValue = valueA.replace(/[$,]/g, '');
        const secondValue = valueB.replace(/[$,]/g, '');

        return (Number(firstValue) - Number(secondValue)) * direction;
      }

      return valueA.localeCompare(valueB) * direction;
    });

    arrayOfRows.forEach((row) => {
      tableBody.append(row);
    });
  });
});

tableBody.addEventListener('click', (e) => {
  const row = e.target.closest('tr');

  const activeRow = tableBody.querySelector('tr.active');

  if (activeRow) {
    activeRow.classList.remove('active');
  }

  row.classList.add('active');
});

const newEmployeeForm = document.createElement('form');

newEmployeeForm.classList.add('new-employee-form');
newEmployeeForm.noValidate = true;
document.body.append(newEmployeeForm);

const nameLabel = document.createElement('label');
const positionLabel = document.createElement('label');
const nameInput = document.createElement('input');
const positionInput = document.createElement('input');

nameLabel.textContent = 'Name: ';
positionLabel.textContent = 'Position: ';

nameInput.setAttribute('name', 'name');
nameInput.setAttribute('type', 'text');
nameInput.setAttribute('data-qa', 'name');
nameInput.required = true;

positionInput.setAttribute('name', 'position');
positionInput.setAttribute('type', 'text');
positionInput.setAttribute('data-qa', 'position');
positionInput.required = true;

nameLabel.append(nameInput);
positionLabel.append(positionInput);

newEmployeeForm.append(nameLabel);
newEmployeeForm.append(positionLabel);

const officeLabel = document.createElement('label');
const officeSelect = document.createElement('select');

officeLabel.textContent = 'Office: ';
officeSelect.setAttribute('name', 'office');
officeSelect.setAttribute('data-qa', 'office');
officeSelect.required = true;

const offices = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];

offices.forEach((office) => {
  const option = document.createElement('option');

  option.value = office;
  option.textContent = office;

  officeSelect.append(option);
});

officeLabel.append(officeSelect);
newEmployeeForm.append(officeLabel);

const ageLabel = document.createElement('label');
const ageInput = document.createElement('input');

const salaryLabel = document.createElement('label');
const salaryInput = document.createElement('input');

ageLabel.textContent = 'Age: ';
ageInput.setAttribute('name', 'age');
ageInput.setAttribute('type', 'number');
ageInput.setAttribute('data-qa', 'age');
ageInput.required = true;
ageLabel.append(ageInput);

salaryLabel.textContent = 'Salary: ';
salaryInput.setAttribute('name', 'salary');
salaryInput.setAttribute('type', 'number');
salaryInput.setAttribute('data-qa', 'salary');
salaryInput.required = true;
salaryLabel.append(salaryInput);

newEmployeeForm.append(ageLabel);
newEmployeeForm.append(salaryLabel);

const submitButton = document.createElement('button');

submitButton.type = 'submit';
submitButton.textContent = 'Save to table';

newEmployeeForm.append(submitButton);

newEmployeeForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const username = nameInput.value.trim();
  const position = positionInput.value.trim();

  if (!username) {
    showNotification('Name cannot be blank', 'error');

    return;
  }

  if (!position) {
    showNotification('Position cannot be blank', 'error');

    return;
  }

  if (username.length < 4) {
    showNotification('Name must contain at least 4 characters', 'error');

    return;
  }

  const ageValue = ageInput.value;

  if (!ageValue) {
    showNotification('Age cannot be blank', 'error');

    return;
  }

  const age = Number(ageValue);

  if (age < 18 || age > 90) {
    showNotification('Invalid age', 'error');

    return;
  }

  const salaryValue = salaryInput.value;

  if (!salaryValue) {
    showNotification('Salary cannot be blank', 'error');

    return;
  }

  const salary = Number(salaryValue);

  if (salary <= 0) {
    showNotification('Salary cannot be zero or less', 'error');

    return;
  }

  const newRow = document.createElement('tr');
  const nameCell = document.createElement('td');
  const positionCell = document.createElement('td');
  const officeCell = document.createElement('td');
  const ageCell = document.createElement('td');
  const salaryCell = document.createElement('td');

  nameCell.textContent = username;
  positionCell.textContent = position;
  officeCell.textContent = officeSelect.value;
  ageCell.textContent = age;
  salaryCell.textContent = '$' + salary.toLocaleString('en-US');

  newRow.append(nameCell);
  newRow.append(positionCell);
  newRow.append(officeCell);
  newRow.append(ageCell);
  newRow.append(salaryCell);

  tableBody.append(newRow);
  newEmployeeForm.reset();

  showNotification('Employee added successfully', 'success');
});

function showNotification(message, type) {
  const element = document.querySelector('.notification');

  if (element) {
    element.remove();
  }

  const notificationBody = document.createElement('div');

  notificationBody.classList.add('notification', type);
  notificationBody.setAttribute('data-qa', 'notification');
  notificationBody.textContent = message;
  document.body.append(notificationBody);
}

tableBody.addEventListener('dblclick', (e) => {
  const cell = e.target.closest('td');

  if (!cell) {
    return;
  }

  // Only one cell can be edited at a time
  const activeInput = tableBody.querySelector('.cell-input');

  if (activeInput) {
    return;
  }

  // Save the original cell value
  const cellValue = cell.textContent;

  // Create input
  const tempInput = document.createElement('input');

  tempInput.classList.add('cell-input');
  tempInput.value = cellValue;

  // Replace cell text with input
  cell.textContent = '';
  cell.append(tempInput);
  tempInput.focus();

  // Save changes
  const saveChanges = () => {
    const newValue = tempInput.value.trim();

    if (newValue) {
      cell.textContent = newValue;
    } else {
      cell.textContent = cellValue;
    }
  };

  // Save on Enter
  tempInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      saveChanges();
    }
  });

  // Save on blur
  tempInput.addEventListener('blur', () => {
    saveChanges();
  });
});
