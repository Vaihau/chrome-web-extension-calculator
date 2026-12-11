class Calculator {
    constructor(previous, current, history) {
        this.previous = previous;
        this.current = current;
        this.history = history;

        this.clear();
    }

    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.stack = [];
        this.expression = '';
        this.parenResult = false;
        this.justEvaluated = false;
    }

    delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if(this.currentOperand === '-') this.currentOperand = '';
        this.justEvaluated = false;
    }

    appendNumber(number) {
        if(this.parenResult) {
            this.chooseOperation('x');
            this.parenResult = false;
        } else if(this.justEvaluated) {
            this.currentOperand = '';
            this.justEvaluated = false;
        }

        if(number === '.' && this.currentOperand.includes('.')) return;

        this.currentOperand += number;
        this.parenResult = false;
    }

    toggleSign() {
        if(this.currentOperand === '') return;

        this.currentOperand = this.currentOperand.toString().startsWith('-')
        ? this.currentOperand.slice(1)
        : '-' + this.currentOperand;

        this.parenResult = false;
        this.justEvaluated = false;
    }

    canCloseParen() {
        return this.stack.length > 0 && (this.currentOperand !== '' || this.previousOperand !== '');
    }

    pressParen() {
        if(this.canCloseParen())
            this.closeParen();
        else
            this.openParen();
    }

    openParen() {
        if(this.currentOperand !== '') {
            if(this.previousOperand !== '' || this.operation != null)
                this.stack.push({ previousOperand: this.previousOperand, operation: this.operation });

            this.stack.push({ previousOperand: this.currentOperand, operation: 'x' });

            this.expression += this.expression.endsWith(')')
            ? ' ('
            : `${this.getDisplayNumber(this.currentOperand)} (`;
        } else {
            this.stack.push({ previousOperand: this.previousOperand, operation: this.operation });

            this.expression += this.expression === '' 
            || this.expression.endsWith('(') 
            || this.expression.endsWith(' ')
            ? '('
            : ' (';
        }

        this.previousOperand = '';
        this.operation = undefined;
        this.currentOperand = '';
        this.parenResult = false;
    }

    closeParen() {
        if(this.stack.length === 0) return;

        if(this.currentOperand === '') {
            if(this.previousOperand === '') return;

            this.currentOperand = this.previousOperand;
            this.previousOperand = '';
            this.operation = undefined;
            this.expression = this.expression.replace(/\s*[+\-x\/]\s*$/, '') + ')';
        } else {
            this.expression += `${this.getDisplayNumber(this.currentOperand)})`;

            if(this.operation != null) this.compute();
        }

        const frame = this.stack.pop();
        this.previousOperand = frame.previousOperand;
        this.operation = frame.operation;
        this.parenResult = true;
    }

    equals() {
        while(this.stack.length > 0) {
            const depth = this.stack.length;
            this.closeParen();

            if(this.stack.length === depth) break;
        }

        this.compute(true);
        this.expression = '';
        this.stack = [];
        this.parenResult = false;
        this.justEvaluated = true;
    }

    chooseOperation(operation) {
        if(this.currentOperand === '') return;

        if(!(this.parenResult && this.expression.endsWith(')')))
            this.expression += this.getDisplayNumber(this.currentOperand);

        this.expression += ` ${operation} `;

        if(this.previousOperand !== '') this.compute(false);

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute(isEqual) {
        let computation;
        const previous = parseFloat(this.previousOperand)
        const current = parseFloat(this.currentOperand)

        if(isNaN(previous) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = previous + current;
            break;
            case '-':
                computation = previous - current;
            break;
            case 'x':
                computation = previous * current;
            break;
            case '/':
                computation = previous / current;
            break;
            default:
                return;
        }

        if(isEqual) {
            this.currentOperand = computation;
            this.addToList();
            this.previousOperand = '';
            this.operation = undefined;
        } else {
            this.currentOperand = computation;
            this.previousOperand = '';
            this.operation = undefined;
        }
    }

    getDisplayNumber(number) {
        number = number.toString();
        const negative = number.startsWith('-');
        if(negative) number = number.slice(1);

        const integer = parseFloat(number.split('.')[0]);
        const decimal = number.split('.')[1];
        let integerDisplay;

        if(isNaN(integer))
            integerDisplay = '';
        else
            integerDisplay = integer.toLocaleString('en', { maximumFractionDigits: 0 });

        const sign = negative && number !== '' ? '-' : '';

        if(decimal != null)
            return `${sign}${integerDisplay}.${decimal}`;
        else
            return `${sign}${integerDisplay}`;
    }

    update() {
        this.current.value = this.getDisplayNumber(this.currentOperand);
        this.previous.value = this.expression;
    }

    addToList() {
        const current = this.currentOperand.toLocaleString('en');
        let operandString = ``;

        if(operandString.endsWith(')'))
            operandString = `${this.previous.value} =`;
        else
            operandString = `${this.previous.value} ${this.current.value} =`;

        this.add(operandString, current);
    }

    add(operandText, resultText) {
        while (this.history.children.length >= 10) this.history.lastElementChild.remove();
        const li = document.createElement('li');
        const operand = document.createElement('p');
        const result = document.createElement('p');

        operand.id = "operand";
        result.id = "result";

        operand.textContent = operandText;
        result.textContent = resultText;

        li.append(operand, result);
        this.history.prepend(li);
    }
}

const previous = document.getElementById('previous');
const current = document.getElementById('current');

const btnNumbers = document.getElementsByClassName('number');
const btnOperations = document.getElementsByClassName('operation');
const equal = document.getElementById('equal');
const del = document.getElementById('delete');
const allClear = document.getElementById('all-clear');
const toggleSign = document.getElementById('toggle-sign');
const parentheses = document.getElementById('parentheses');
const history = document.getElementById('history');

const calculator = new Calculator(previous, current, history);


Array.from(btnNumbers).forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.textContent)
        calculator.update();
    });
});

Array.from(btnOperations).forEach(button => {
    button.addEventListener('click', () => {
        calculator.chooseOperation(button.textContent)
        calculator.update();
    });
});

equal.addEventListener('click', () => {
    calculator.equals();
    calculator.update();
});

allClear.addEventListener('click', () => {
    calculator.clear();
    calculator.update();
});

del.addEventListener('click', () => {
    calculator.delete();
    calculator.update();
});

toggleSign.addEventListener('click', () => {
    calculator.toggleSign();
    calculator.update();
});

parentheses.addEventListener('click', () => {
    calculator.pressParen();
    calculator.update();
});
