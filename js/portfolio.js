// Portfolio filter: show only the projects that match the clicked button
const buttons = document.querySelectorAll('.filter-btn');
const projects = document.querySelectorAll('.project');

buttons.forEach(function (button) {
  button.addEventListener('click', function () {
    const filter = button.dataset.filter;

    // 1. Highlight the clicked button
    buttons.forEach(function (b) { b.classList.remove('active'); });
    button.classList.add('active');

    // 2. Show or hide each project card
    projects.forEach(function (project) {
      const match = filter === 'all' || project.dataset.category === filter;
      project.hidden = !match;
    });
  });
});