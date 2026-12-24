'use strict';

// write code here
const tableSort = {
  column: -1,
  order: 1,
};

const tbody = document.querySelector('tbody');

const pushNotification = (description, type) => {
  const notification = document.createElement('div');

  notification.classList.add('notification', type);
  notification.setAttribute('data-qa', 'notification');

  const header = document.createElement('h2');

  header.textContent = type[0].toUpperCase() + type.slice(1);
  header.className = 'title';

  const desc = document.createElement('p');

  (description[0].toUpperCase() + description.slice(1))
    .split('\n')
    .forEach((line) => {
      const lineDiv = document.createElement('div');

      lineDiv.append(line);
      desc.append(lineDiv);
    });

  notification.append(header, desc);

  document.body.append(notification);

  setTimeout(() => {
    notification.hidden = true;
  }, 2000);
};

const numValue = (data) => +data.replace('$', '').replaceAll(',', '');

document.querySelector('thead').addEventListener('click', (e) => {
  const th = e.target.closest('TH');

  if (!th) {
    return;
  }

  const rows = [...tbody.rows];
  const columnIndex = th.cellIndex;
  const sortOrder =
    tableSort.column === columnIndex ? (tableSort.order *= -1) : 1;

  const strValue = (row) => row.cells[columnIndex].textContent.trim();

  rows.sort((a, b) => {
    const aString = strValue(a);
    const bString = strValue(b);

    const aNumber = numValue(aString);
    const bNumber = numValue(bString);

    if (!Number.isNaN(aNumber)) {
      return (aNumber - bNumber) * sortOrder;
    }

    return sortOrder === 1
      ? aString.localeCompare(bString)
      : bString.localeCompare(aString);
  });

  tbody.append(...rows);

  tableSort.column = columnIndex;
  tableSort.order = sortOrder;
});

const NAME_MIN_LENGTH = 4;
const MIN_AGE = 18;
const MAX_AGE = 90;

tbody.addEventListener('click', (e) => {
  tbody.querySelector('.active')?.classList.remove('active');

  const tr = e.target.closest('TR');

  if (!tr) {
    return;
  }

  tr.classList.add('active');
});

tbody.addEventListener('dblclick', (e) => {
  const td = e.target.closest('td');

  if (!td) {
    return;
  }

  const selectCellText = () => {
    const range = document.createRange();

    range.selectNodeContents(td);

    const selection = window.getSelection();

    selection.removeAllRanges();
    selection.addRange(range);
  };

  const validateInput = () => {
    const text = td.textContent.trim();

    if (!text) {
      pushNotification('Cannot replace with empty value.', 'error');
      td.textContent = validatedText;

      return;
    }

    const columnIndex = td.cellIndex;

    if (columnIndex === 0 && text.length < NAME_MIN_LENGTH) {
      pushNotification('Name cannot be lower than 4 chars.', 'error');
      td.textContent = validatedText;

      return;
    }

    if (columnIndex === 2 && !validLocations.includes(text)) {
      pushNotification('Invalid office location.', 'error');
      td.textContent = validatedText;

      return;
    }

    if (columnIndex === 3) {
      const age = +text;

      if (isNaN(age) || age < MIN_AGE || age > MAX_AGE) {
        pushNotification(
          `Age value must be a number between ${MIN_AGE} and ${MAX_AGE}.`,
          'error',
        );
        td.textContent = validatedText;

        return;
      }
      td.textContent = age;
    }

    if (columnIndex === 4) {
      const salary = numValue(text);

      if (isNaN(salary)) {
        pushNotification('Invalid salary data.', 'error');
        td.textContent = validatedText;

        return;
      }

      td.textContent = '$' + salary.toLocaleString('en-US');
    }

    validatedText = td.textContent;
  };

  const endEditMode = () => {
    td.classList.remove('cell-input');
    td.removeAttribute('contentEditable');
  };

  td.classList.add('cell-input');
  td.contentEditable = 'plaintext-only';
  selectCellText();

  let validatedText = td.textContent;

  td.addEventListener('keydown', (keyE) => {
    if (keyE.key === 'Enter') {
      keyE.preventDefault();
      validateInput();
      endEditMode();
    } else if (keyE.key === 'Escape') {
      keyE.preventDefault();
      td.textContent = validatedText;
      endEditMode();
    }
  });

  td.addEventListener('blur', () => {
    validateInput();
    endEditMode();
  });
});

const form = document.createElement('form');

form.classList.add('new-employee-form');

form.innerHTML = `
    <label>
      Name:
      <input type="text" name="name" data-qa="name" required>
    </label>
    <label>
      Position:
      <input type="text" name="position" data-qa="position" required>
    </label>
    <label>
      Office:
      <select name="office" data-qa="office" required>
      </select>
    </label>
    <label>
      Age:
      <input type="number" name="age"  data-qa="age" required>
    </label>
    <label>
      Salary:
      <input type="number" name="salary" data-qa="salary" required>
    </label>

    <button type="submit">Save to table</button>
`;

const validLocations = [
  'Tokyo',
  'Singapore',
  'London',
  'New York',
  'Edinburgh',
  'San Francisco',
];

validLocations.forEach((element, key) => {
  form.elements.office[key] = new Option(element);
});

document.body.append(form);

form.querySelector('button').addEventListener('click', (e) => {
  e.preventDefault();

  const row = {
    name: form.elements.name.value.trim(),
    position: form.elements.position.value.trim(),
    office: form.elements.office.value,
    age: +form.elements.age.value,
    salary: '$' + (+form.elements.salary.value).toLocaleString('en-US'),
  };

  if (!row.name || !row.position || !row.office || !row.age || !row.salary) {
    pushNotification('Fields cannot be empty.', 'error');

    return;
  }

  if (row.name.length < NAME_MIN_LENGTH) {
    pushNotification('Name cannot be lower than 4 chars.', 'error');

    return;
  }

  if (row.age < MIN_AGE || row.age > MAX_AGE) {
    pushNotification(
      `Age cannot be lower than ${MIN_AGE}\nor higher than ${MAX_AGE}.`,
      'error',
    );

    return;
  }

  const tr = document.createElement('tr');

  for (const cellText of Object.values(row)) {
    const td = document.createElement('td');

    td.textContent = cellText;
    tr.append(td);
  }

  tbody.append(tr);

  pushNotification('Row added succesfully.', 'success');

  form.reset();
});
