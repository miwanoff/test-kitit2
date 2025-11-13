// Запускаємо код, коли сторінка повністю завантажилась
document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Отримуємо всі потрібні елементи зі сторінки ---
  const startScreen = document.getElementById("start-screen");
  const quizScreen = document.getElementById("quiz-screen");
  const resultsScreen = document.getElementById("results-screen");

  // ❗️ ВИДАЛЕНО: const startBtn = document.getElementById('start-btn');
  const restartBtn = document.getElementById("restart-btn");

  const progressBar = document.getElementById("progress-bar");
  const questionText = document.getElementById("question-text");
  const answerButtons = document.getElementById("answer-buttons");
  const resultContent = document.getElementById("result-content");

  // --- 2. Глобальні змінні ---
  let allQuestions = []; // Тут будуть всі запитання з JSON
  let currentQuestionIndex = 0; // Поточний номер запитання
  let userScores = { a: 0, b: 0, c: 0, d: 0, e: 0 }; // Лічильник балів
  let userClass = ""; // Клас учня

  // --- 3. Слухачі подій ---
  // ❗️ ОНОВЛЕНО: Тепер ми шукаємо всі кнопки з класом .start-btn
  const startButtons = document.querySelectorAll(".start-btn");
  startButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault(); // Додано, щоб посилання-кнопки не "стрибали"
      startQuiz();
    });
  });

  restartBtn.addEventListener("click", restartQuiz);

  // --- 4. Логіка рекомендацій (База Даних Курсів) ---
  // Це "серце" нашої логіки, що поєднує архетип, вік та курси з файлів
  const courseRecommendations = {
    // == ТВОРЕЦЬ (a) ==
    "a-2-4": [
      {
        id: "Graphics",
        name: "Основи комп’ютерної графіки",
        why: "Це ідеальний перший крок, щоб навчитися малювати на комп'ютері та втілювати свої яскраві ідеї.",
      },
      { id: "Photopea", name: "Графічний дизайн з Photopea", why: "" },
    ],
    "a-5-7": [
      {
        id: "Blender",
        name: "3D моделювання у Blender",
        why: "Ти зможешь створювати не просто малюнки, а цілі тривимірні світи та персонажів, як у Pixar!",
      },
      { id: "AI & Graphics", name: "AI & Graphics", why: "" },
      { id: "Video", name: "Відеомонтаж", why: "" },
      { id: "Synfig Studio", name: "Створення 2D векторної анімації", why: "" },
    ],
    "a-8-11": [
      {
        id: "UX/UI",
        name: "Основи UX/UI-дизайну",
        why: "Твоє почуття прекрасного може створювати не просто красиві, а й неймовірно зручні сайти та додатки.",
      },
      { id: "Small web", name: "Основи Web-дизайну (HTML+CSS+Figma)", why: "" },
    ],
    // == СТРАТЕГ (b) ==
    "b-2-4": [
      // У файлах не було чітких курсів, беремо логічні
      {
        id: "Scratch",
        name: "Програмування у Scratch",
        why: "Це як шахи, але у світі коду. Ти навчишся будувати логіку та стратегії, створюючи свої ігри.",
      },
    ],
    "b-5-7": [
      {
        id: "Minecraft у Python",
        name: "Програмування Minecraft у Python",
        why: "Ти зможеш керувати цілим світом Minecraft за допомогою логіки коду. Це справжня магія для стратега!",
      },
      { id: "Хмарні KT", name: "Хмарні комп’ютерні технології", why: "" },
    ],
    "b-8-11": [
      {
        id: "Python 1",
        name: "Python (всі рівні)",
        why: "Це мова №1 для аналізу даних, штучного інтелекту та складних розрахунків. Ідеально для твого аналітичного розуму.",
      },
      { id: "C++", name: "C++", why: "" },
      { id: "C#", name: "C#.Net", why: "" },
      { id: "Java", name: "Програмування на Java", why: "" },
      { id: "Web-3", name: "PHP+WordPress. Back-end розробка", why: "" },
    ],
    // == КОНСТРУКТОР (c) ==
    "c-2-4": [
      {
        id: "Minecraft 1",
        name: "Програмування в Minecraft (блочною)",
        why: "Ти любиш будувати? А як щодо того, щоб будувати не тільки будинки, а й логіку гри? Це твій шанс!",
      },
      { id: "Scratch", name: "Програмування у Scratch", why: "" },
      { id: "Construct", name: "Construct 3", why: "" },
    ],
    "c-5-7": [
      {
        id: "Roblox",
        name: "Програмування 3D ігор у Roblox studio",
        why: "Перестань просто грати в ігри – почни їх створювати! Цей курс дасть тобі інструменти, щоб зібрати гру мрії.",
      },
      { id: "Godot", name: "Створення ігор у Godot", why: "" },
      { id: "Thunkable", name: "Створення мобільних додатків", why: "" },
    ],
    "c-8-11": [
      {
        id: "Web-1",
        name: "Front-end web розробка",
        why: "Це як LEGO, але для Інтернету. Ти будеш 'збирати' сайти з коду і бачити, як вони оживають.",
      },
      { id: "Web", name: "Web-академія", why: "" },
      { id: "Web-2", name: "JavaScript Advanced", why: "" },
      { id: "C#", name: "C#.Net (для Unity)", why: "" },
    ],
    // == КОМУНІКАТОР (d) ==
    "d-2-4": [
      // У файлах не було, беремо найближче
      {
        id: "Synfig Studio",
        name: "Створення 2D векторної анімації",
        why: "Ти любиш розповідати історії? Анімація – це дивовижний спосіб донести свої ідеї до світу!",
      },
    ],
    "d-5-7": [
      {
        id: "Video",
        name: "Відеомонтаж",
        why: "Твоя харизма та вміння спілкуватися + навички монтажу = рецепт успішного блогера. Розкажи світові про себе!",
      },
    ],
    "d-8-11": [
      // Базуючись на сайті (як ми обговорювали)
      {
        id: "SMM",
        name: "Digital-маркетинг та SMM",
        why: "Твоя суперсила – спілкування. Цей курс навчить тебе, як перетворити це на професію і керувати увагою тисяч людей.",
      },
      {
        id: "Small web",
        name: "Основи Web-дизайну",
        why: "Ти зможеш створювати 'обличчя' брендів в Інтернеті.",
      },
    ],
    // == ДОСЛІДНИК (e) ==
    "e-2-4": [
      {
        id: "KODU",
        name: "Програмуємо граючи (Kodu + Minecraft + Construct3 + Roblox)",
        why: "Тобі цікаво все? Супер! Цей курс – як шведський стіл, де ти спробуєш 4 різні технології і вибереш улюблену.",
      },
    ],
    "e-5-7": [
      {
        id: "Unity",
        name: "Розробка 2D та 3D ігор на Unity 3D",
        why: "Для тебе одного напрямку замало! Розробка ігор – це ідеальний мікс: тут і код (Стратег), і дизайн (Творець), і будівництво (Конструктор).",
      },
      { id: "Web-Dive", name: "Занурення у WEB-розробку", why: "" },
    ],
    "e-8-11": [
      {
        id: "Web-Dive",
        name: "Занурення у WEB-розробку: від школяра до профі",
        why: "Тобі нудно робити щось одне? Цей курс – ідеальний старт. Ти спробуєш усе, з чого складається веб-сайт.",
      },
      { id: "Web", name: "Web-академія", why: "" },
    ],
  };

  // --- 5. Контент для сторінки результатів ---
  const archetypeData = {
    a: {
      name: "Творець 🎨",
      image:
        "https://images.unsplash.com/photo-1572044162444-323d06947d17?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", //
      greeting: "О, привіт, наш особистий Пікассо цифрового світу!",
      description:
        "Ти — <strong>Творець</strong>! У тобі живе неймовірне почуття прекрасного. Ти бачиш світ не просто як набір предметів, а як композицію, кольори та форми. Твоя суперсила – не просто 'зробити', а 'зробити красиво'. Поки інші думають 'як?', ти думаєш 'як це *має виглядати*?'. Це рідкісний і цінний дар!",
      motto:
        "Твоє покликання – перетворювати хаос на гармонію, а нудні пікселі – на мистецтво. Світ потребує твоєї краси!",
    },
    b: {
      name: "Стратег 🧠",
      image:
        "https://images.unsplash.com/photo-1611606003196-23e590d73f0a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", //
      greeting:
        "Вітаємо, майбутній Гросмейстре! Так, ми знаємо, що ти вже прорахував усі варіанти.",
      description:
        "Ти — <strong>Стратег</strong>! Твій мозок – це надпотужний процесор, що обожнює складні задачі. Ти бачиш не просто гру, а всю систему правил. Ти любиш, коли все логічно, чітко і працює як годинник. Тебе не лякають складні головоломки – тебе лякає їх відсутність. Це ти той самий, хто збирає кубик Рубіка, поки інші читають інструкцію.",
      motto:
        "Твоя місія – розв'язувати задачі, які іншим здаються неможливими. Вперед, будувати системи!",
    },
    c: {
      name: "Конструктор 🛠️",
      image:
        "https://images.unsplash.com/photo-1618347413243-a5e7e83e680a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", //
      greeting:
        "Привіт, майстер! А ми якраз шукали того, хто знає, як все це працює.",
      description:
        "Ти — <strong>Конструктор</strong>! Тобі недостатньо просто користуватися речами – тобі треба знати, як вони влаштовані. Твоє улюблене запитання – 'а що буде, якщо...?' Ти обожнюєш розбирати, збирати, змушувати речі працювати і бачити миттєвий результат. Ти той, хто в дитинстві будував з LEGO цілі міста (а не один будиночок). Твоя сила – втілювати ідеї в життя.",
      motto:
        "Не просто мрій – будуй! Кожен рядок коду, який ти напишеш, – це цеглинка у твоїй майбутній імперії.",
    },
    d: {
      name: "Комунікатор 🎤",
      image:
        "https://images.unsplash.com/photo-1528605248644-14dd04022da1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", //
      greeting: "А ось і душа компанії! Ми вже зачекалися на тебе.",
      description:
        "Ти — <strong>Комунікатор</strong>! Ти інтуїтивно розумієш людей, легко знаходиш спільну мову і вмієш пояснювати складні речі простими словами. Поки технарі створюють крутий продукт, ти той, хто зможе розповісти про нього світу так, що всі його захочуть. У сучасному світі це не просто навичка, це – суперсила. Ти можеш надихати, об'єднувати та вести за собою.",
      motto:
        "Технології створюють інструменти, але ти створюєш зв'язки. Твій голос може змінити світ!",
    },
    e: {
      name: "Дослідник 🧭",
      image:
        "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", //
      greeting: "Ого, та ти ж людина-оркестр! Тобі не нудно живеться.",
      description:
        "Ти — <strong>Дослідник</strong>! Тобі цікаво все і одразу. Ти, як Леонардо да Вінчі, хочеш спробувати себе і в малюванні, і в інженерії. Тобі нудно йти однією дорогою, твій шлях – це перехрестя можливостей. Не картай себе за це! Це твоя унікальна перевага: ти можеш поєднувати знання з різних сфер і створювати щось абсолютно нове, що й не снилося вузьким спеціалістам.",
      motto:
        "Не бійся пробувати все. Твоя сила не в одній навичці, а в їх унікальному поєднанні!",
    },
  };

  // --- 6. Основні функції ---

  /**
   * Починає тест: ховає старт, показує тест, завантажує запитання
   */
  async function startQuiz() {
    startScreen.classList.add("d-none");
    resultsScreen.classList.add("d-none"); // Переконуємось, що результати сховані
    quizScreen.classList.remove("d-none");

    localStorage.clear();
    userScores = { a: 0, b: 0, c: 0, d: 0, e: 0 };
    userClass = "";
    currentQuestionIndex = 0;

    try {
      // ⭐️ ЗАПИТ AJAX (FETCH) ⭐️
      const response = await fetch("data/questions.json");
      if (!response.ok) throw new Error("Не вдалося завантажити запитання");
      allQuestions = await response.json();

      showQuestion();
    } catch (error) {
      console.error(error);
      questionText.innerText =
        "Помилка завантаження тесту. Спробуйте оновити сторінку.";
    }
  }

  /**
   * Показує поточне запитання та відповіді
   */
  function showQuestion() {
    answerButtons.innerHTML = ""; // Очищуємо попередні кнопки

    const question = allQuestions[currentQuestionIndex];
    questionText.innerText = question.question;

    // Оновлюємо прогрес-бар
    const progress = (currentQuestionIndex / allQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressBar.setAttribute("aria-valuenow", progress);
    progressBar.innerText = `${currentQuestionIndex} / ${allQuestions.length}`; // Починаємо з 0/11, покажемо 1/11 на першій відповіді
    if (currentQuestionIndex > 0) {
      progressBar.innerText = `${currentQuestionIndex} / ${
        allQuestions.length - 1
      }`;
      const realProgress =
        ((currentQuestionIndex - 1) / (allQuestions.length - 1)) * 100;
      progressBar.style.width = `${realProgress}%`;
    }

    // Створюємо кнопки
    question.answers.forEach((answer) => {
      const button = document.createElement("button");
      button.className = "btn btn-outline-primary btn-lg"; // Використовуємо стандартні класи Bootstrap
      button.innerText = answer.text;
      button.dataset.value = answer.value;
      button.addEventListener("click", selectAnswer);
      answerButtons.appendChild(button);
    });
  }

  /**
   * Обробляє вибір відповіді
   */
  function selectAnswer(e) {
    const selectedValue = e.target.dataset.value;

    // ⭐️ ЗБЕРІГАННЯ В LOCAL STORAGE ⭐️
    if (currentQuestionIndex === 0) {
      // Це перше запитання про клас
      userClass = selectedValue;
      localStorage.setItem("userClass", userClass);
    } else {
      // Це звичайне запитання, додаємо бали
      if (userScores.hasOwnProperty(selectedValue)) {
        userScores[selectedValue]++;
      }
      localStorage.setItem("quizScores", JSON.stringify(userScores));
    }

    currentQuestionIndex++;

    if (currentQuestionIndex < allQuestions.length) {
      showQuestion(); // Показуємо наступне запитання
    } else {
      // Оновлюємо прогрес-бар до 100% на фіналі
      progressBar.style.width = `100%`;
      progressBar.innerText = `Готово!`;

      // Маленька затримка, щоб користувач побачив "Готово!"
      setTimeout(showResults, 500);
    }
  }

  /**
   * Визначає архетип і показує екран результатів
   */
  function showResults() {
    quizScreen.classList.add("d-none"); // Ховаємо тест
    resultsScreen.classList.remove("d-none"); // Показуємо результати

    const finalUserClass = localStorage.getItem("userClass");
    const finalScoresJSON = localStorage.getItem("quizScores");

    if (!finalUserClass || !finalScoresJSON) {
      resultContent.innerHTML =
        "<h2>Ой!</h2><p>Сталася помилка, і ми не зберегли твої відповіді. Спробуй, будь ласка, пройти тест знову.</p>";
      return;
    }

    const finalScores = JSON.parse(finalScoresJSON);

    // Визначаємо переможця (архетип)
    let maxScore = -1;
    let mainArchetype = "";

    for (const [archetype, score] of Object.entries(finalScores)) {
      if (score > maxScore) {
        maxScore = score;
        mainArchetype = archetype;
      }
    }

    // Генеруємо HTML-код для результату
    const content = getResultContentHTML(mainArchetype, finalUserClass);
    resultContent.innerHTML = content;
  }

  /**
   * Генерує повний HTML для сторінки результатів
   */
  function getResultContentHTML(archetype, userClass) {
    const data = archetypeData[archetype];
    if (!data) return "<p>Не вдалося визначити архетип.</p>";

    const courses = courseRecommendations[`${archetype}-${userClass}`] || [];

    let coursesHTML = "";
    if (courses.length > 0) {
      const primaryCourse = courses[0];
      const otherCourses = courses.slice(1);

      // Основна рекомендація
      coursesHTML += `
                <div class="card bg-primary text-white p-4 my-4">
                    <h4>Твій ТОП-вибір: ${primaryCourse.name}</h4>
                    <p><strong>Чому саме це?</strong> ${primaryCourse.why}</p>
                </div>
            `;

      // Інші курси
      if (otherCourses.length > 0) {
        coursesHTML +=
          "<h5>Також тобі може сподобатися:</h5><ul class='list-group list-group-flush'>";
        otherCourses.forEach((course) => {
          coursesHTML += `<li class='list-group-item'>${course.name}</li>`;
        });
        coursesHTML += "</ul>";
      }
    } else {
      coursesHTML =
        "<p>Ми поки підбираємо ідеальні курси для твоєї унікальної комбінації віку та навичок. Зазирни до нас трохи згодом!</p>";
    }

    // Збираємо все до купи
    // Використовуємо класи Bootstrap для кращого вигляду
    return `
            <div class="text-center">
                <h2 class="card-title">${data.greeting}</h2>
                <h3 class="display-6">Ти — <strong>${data.name}</strong></h3>
            </div>
            
            <img src="${data.image}" alt="${data.name}" class="img-fluid rounded-3 my-4" style="width: 100%; max-height: 400px; object-fit: cover;">
            
            <p class="lead">${data.description}</p>
            <blockquote class="blockquote text-center fst-italic my-4">
                <p>"${data.motto}"</p>
            </blockquote>
            
            <hr>
            
            <h3 class="text-center mt-4">Твій персональний план розвитку</h3>
            <p class="text-center text-muted">На основі твого архетипу та класу (${userClass}), ось що ми рекомендуємо:</p>
            
            ${coursesHTML}
        `;
  }

  /**
   * Починає тест знову
   */
  function restartQuiz() {
    resultsScreen.classList.add("d-none");
    quizScreen.classList.add("d-none");
    startScreen.classList.remove("d-none");
    // Всі змінні та localStorage очистяться при наступному startQuiz()
  }
}); // Кінець 'DOMContentLoaded'
