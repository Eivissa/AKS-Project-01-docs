const english = document.documentElement.lang === "en";
const labels = english
  ? { copy: "Copy code", copied: "Copied", failed: "Copy failed. Select and copy the code manually." }
  : { copy: "코드 복사", copied: "복사됨", failed: "복사하지 못했습니다. 코드를 선택해 직접 복사하세요." };

for (const code of document.querySelectorAll("pre > code")) {
  const pre = code.parentElement;
  const tools = document.createElement("div");
  tools.className = "code-tools";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = labels.copy;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  tools.append(button, status);
  pre.before(tools);
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = labels.copied;
    } catch (error) {
      status.textContent = labels.failed;
      console.error("Could not copy code to the clipboard.", error);
    }
  });
}
