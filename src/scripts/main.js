'use strict';

// write code here
const table = document.querySelector('table');
const tBody = table.querySelector('tbody');
const dataArray = Array.from(tBody.querySelectorAll('tr'));
let isAscending = false;
let lastSortedColumn = null;

function helper(salary) {
  return Number(salary.replaceAll('$', '').replaceAll(',', ''));
}

table.addEventListener('click', (e) => {
  const category = e.target.closest('thead th');

  if (!category) {
    return;
  }

  const cellIndex = category.cellIndex;

  if (lastSortedColumn !== cellIndex) {
    isAscending = false;
    lastSortedColumn = cellIndex;
  } else {
    isAscending = !isAscending;
  }

  dataArray.sort((a, b) => {
    const pracA = a.cells[cellIndex].textContent;
    const pracB = b.cells[cellIndex].textContent;

    if (cellIndex <= 2 && isAscending === false) {
      return pracA.localeCompare(pracB);
    }

    if (cellIndex <= 2 && isAscending === true) {
      return pracB.localeCompare(pracA);
    }

    if (cellIndex === 3 && isAscending === false) {
      return Number(pracA) - Number(pracB);
    }

    if (cellIndex === 3 && isAscending === true) {
      return Number(pracB) - Number(pracA);
    }

    if (cellIndex === 4 && isAscending === false) {
      return helper(pracA) - helper(pracB);
    }

    if (cellIndex === 4 && isAscending === true) {
      return helper(pracB) - helper(pracA);
    }
  });

  dataArray.forEach((row) => {
    tBody.append(row);
  });
});

table.addEventListener('click', (e) => {
  const classActive = tBody.querySelectorAll('.active');
  const selected = e.target.closest('tbody tr');

  if (!selected) {
    return;
  }

  classActive.forEach((a) => {
    a.classList.remove('active');
  });

  selected.classList.add('active');
});

const body = document.querySelector('body');
const form = document.createElement('form');

form.classList.add('new-employee-form');
form.noValidate = true;

const cities = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];

function createOption(city) {
  const option = document.createElement('option');

  option.value = city;
  option.textContent = city;

  return option;
}

function createSetLabelAndInput(fieldName, type = 'text') {
  const label = document.createElement('label');

  label.textContent = `${fieldName}:`;

  if (fieldName.toLowerCase() === 'office') {
    const select = document.createElement('select');

    select.name = fieldName.toLowerCase();
    select.dataset.qa = fieldName.toLowerCase();
    select.required = true;

    cities.forEach((city) => {
      select.append(createOption(city));
    });
    label.append(select);
  } else {
    const input = document.createElement('input');

    input.name = fieldName.toLowerCase();
    input.type = type;
    input.dataset.qa = fieldName.toLowerCase();
    input.required = true;

    label.append(input);
  }

  return label;
}

form.append(createSetLabelAndInput('Name'));

form.append(createSetLabelAndInput('Position'));

form.append(createSetLabelAndInput('Office'));

form.append(createSetLabelAndInput('Age', 'number'));

form.append(createSetLabelAndInput('Salary', 'number'));

const button = document.createElement('button');

button.type = 'submit';
button.textContent = 'Save to table';

form.append(button);

body.append(form);

function createNotification(type, message) {
  const div = document.createElement('div');

  div.classList.add(type);
  div.dataset.qa = 'notification';
  div.textContent = message;
  body.append(div);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const notification = document.querySelector('[data-qa="notification"]');

  if (notification) {
    notification.remove();
  }

  const nameLength = form.querySelector('[data-qa="name"]');

  if (nameLength.value.length < 4) {
    createNotification('error', 'Masz za krótkie imię XD.');

    return;
  }

  const positionInput = form.querySelector('[data-qa="position"]');

  if (!positionInput.value) {
    createNotification('error', 'Uzupełnij to pole');

    return;
  }

  const ageInput = form.querySelector('[data-qa="age"]');

  if (Number(ageInput.value) < 18 || Number(ageInput.value) > 90) {
    createNotification('error', 'Załóż pieluchę');

    return;
  }

  const salaryInput = Number(form.querySelector('[data-qa="salary"]').value);

  if (!salaryInput) {
    createNotification('error', 'Uzupełnij to pole');

    return;
  }

  const tr = document.createElement('tr');
  const nameCell = document.createElement('td');

  nameCell.textContent = nameLength.value;
  tr.append(nameCell);

  const position = document.createElement('td');

  position.textContent = positionInput.value;
  tr.append(position);

  const officeinput = form.querySelector('[data-qa="office"]');
  const office = document.createElement('td');

  office.textContent = officeinput.value;
  tr.append(office);

  const age = document.createElement('td');

  age.textContent = ageInput.value;
  tr.append(age);

  const salary = document.createElement('td');

  salary.textContent = `$${salaryInput.toLocaleString('en-US')}`;
  tr.append(salary);

  tBody.append(tr);
  dataArray.push(tr);
  createNotification('success', 'Dodano pomyślnie ;)');
});

table.addEventListener('dblclick', (e) => {
  const toEdit = e.target.closest('td');
  const actualEdit = table.querySelector('.cell-input');

  if (!toEdit) {
    return;
  }

  if (actualEdit) {
    if (!toEdit.contains(actualEdit)) {
      actualEdit.blur();
    } else {
      return;
    }
  }

  const actualInput = toEdit.textContent;

  toEdit.textContent = '';

  const cellInput = document.createElement('input');

  cellInput.classList.add('cell-input');
  cellInput.value = actualInput;
  toEdit.append(cellInput);
  cellInput.focus();

  cellInput.addEventListener('blur', () => {
    if (!cellInput.value) {
      toEdit.textContent = actualInput;
    } else {
      toEdit.textContent = cellInput.value;
    }
    cellInput.remove();
  });

  cellInput.addEventListener('keydown', (k) => {
    if (k.key === 'Enter') {
      cellInput.blur();
    }
  });
});
