"use strict";

let expression = [];
let display = document.getElementById("display");
let isScientificMode = false;

function roundNumber(num, precision = 10) {
  return +(Math.round(num + "e" + precision) + "e-" + precision);
}

function handleScientificFunction(funcName) {
  const currentValue = parseFloat(display.value);
  if (isNaN(currentValue)) {
    showError("请先输入一个数字");
    return;
  }

  let result;
  switch (funcName) {
    case "sin":
      result = Math.sin(currentValue);
      break;
    case "cos":
      result = Math.cos(currentValue);
      break;
    case "tan":
      result = Math.tan(currentValue);
      break;
    case "log":
      if (currentValue <= 0) {
        showError("对数的参数必须大于0");
        return;
      }
      result = Math.log10(currentValue);
      break;
    case "ln":
      if (currentValue <= 0) {
        showError("对数的参数必须大于0");
        return;
      }
      result = Math.log(currentValue);
      break;
    case "sqrt":
      if (currentValue < 0) {
        showError("负数没有实数平方根");
        return;
      }
      result = Math.sqrt(currentValue);
      break;
    case "pow2":
      result = Math.pow(currentValue, 2);
      break;
    case "pow3":
      result = Math.pow(currentValue, 3);
      break;
    case "1/x":
      if (currentValue === 0) {
        showError("除数不能为零");
        return;
      }
      result = 1 / currentValue;
      break;
    case "fact":
      if (currentValue < 0 || !Number.isInteger(currentValue)) {
        showError("阶乘只适用于非负整数");
        return;
      }
      if (currentValue > 170) {
        showError("数字太大");
        return;
      }
      result = factorial(currentValue);
      break;
    default:
      showError("未知操作");
      return;
  }

  display.value = roundNumber(result);
}

function factorial(n) {
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

function appendPi() {
  if (display.value === "Error" || display.value.includes("错误") || display.value.includes("不能") || display.value.includes("未知") || display.value.includes("数字")) {
    clearDisplay();
  }
  
  const lastChar = display.value.trim().slice(-1);
  if (display.value.trim() === '' || ['+', '-', '*', '/', '%', '^'].includes(lastChar)) {
    display.value += Math.PI.toString();
  } else {
    const parts = display.value.split(' ');
    if (parts.length > 1) {
      parts[parts.length - 1] = Math.PI.toString();
      display.value = parts.join(' ');
    } else {
      display.value = Math.PI.toString();
    }
  }
}

function toggleMode() {
  isScientificMode = !isScientificMode;
  const scientificButtons = document.getElementById("scientificButtons");
  const toggleButton = document.getElementById("toggleMode");
  
  if (isScientificMode) {
    scientificButtons.style.display = "grid";
    toggleButton.textContent = "普通";
  } else {
    scientificButtons.style.display = "none";
    toggleButton.textContent = "科学";
  }
}

function showError(message) {
  display.value = message;
  setTimeout(() => {
    if (display.value === message) {
      clearDisplay();
    }
  }, 2000);
}

function appendValue(value) {
  if (display.value === "Error" || display.value.includes("错误") || display.value.includes("不能") || display.value.includes("未知") || display.value.includes("数字")) {
    clearDisplay();
  }
  display.value += value;
}

function appendOperator(operator) {
  if (display.value.trim() === '' || ['+', '-', '*', '/', '%', '^'].includes(display.value.trim().slice(-1))) {
    return;
  }

  display.value += ` ${operator} `;
}

function appendPower() {
  if (display.value.trim() === '' || ['+', '-', '*', '/', '%', '^'].includes(display.value.trim().slice(-1))) {
    return;
  }

  display.value += ` ^ `;
}

function clearDisplay() {
  display.value = "";
}

function backSpace() {
  display.value = display.value.slice(0, -1);
}

function copyResult() {
  const displayValue = display.value;
  
  if (displayValue === "") {
    showError("没有可复制的内容");
    return;
  }
  
  if (displayValue === "Error" || displayValue.includes("错误") || displayValue.includes("不能") || displayValue.includes("未知") || displayValue.includes("数字")) {
    showError("不能复制错误信息");
    return;
  }

  if (navigator.clipboard) {
    navigator.clipboard.writeText(displayValue)
      .then(() => {
        const originalValue = display.value;
        display.value = "已复制到剪贴板!";
        setTimeout(() => {
          display.value = originalValue;
        }, 1000);
      })
      .catch(() => {
        showError("复制失败");
      });
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = displayValue;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      const originalValue = display.value;
      display.value = "已复制到剪贴板!";
      setTimeout(() => {
        display.value = originalValue;
      }, 1000);
    } catch (e) {
      showError("复制失败");
    }
    document.body.removeChild(textarea);
  }
}

function calculate() {
  let tokens = display.value.split(" ");
  let stack = [];
  let operator = null;

  for (let token of tokens) {
    if (!isNaN(token) && token !== "") {
      stack.push(parseFloat(token));
    } else if (token !== "") {
      operator = token;
    }
  }

  if (stack.length === 0) {
    showError("请输入表达式");
    return;
  }

  if (operator && stack.length < 2) {
    showError("表达式不完整");
    return;
  }

  let result = stack[0];
  for (let i = 1; i < stack.length; i++) {
    switch (operator) {
      case '+':
        result = roundNumber(result + stack[i]);
        break;
      case '-':
        result = roundNumber(result - stack[i]);
        break;
      case '*':
        result = roundNumber(result * stack[i]);
        break;
      case '/':
        if (stack[i] === 0) {
          showError("除数不能为零");
          return;
        }
        result = roundNumber(result / stack[i]);
        break;
      case '%':
        result = roundNumber(result % stack[i]);
        break;
      case '^':
        result = roundNumber(Math.pow(result, stack[i]));
        break;
      default:
        showError("未知运算符");
        return;
    }
  }

  display.value = result;
}
