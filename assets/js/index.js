function delay_function(func, wait) {
  var timeout;
  return function() {
    var context = this;
    var args = arguments;
    var later = function() {
      clearTimeout(timeout);
      func.apply(context, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait || 100);
  };
}

function limit_function(func, limit) {
  var in_throttle;
  return function() {
    var args = arguments;
    var context = this;
    if (!in_throttle) {
      func.apply(context, args);
      in_throttle = true;
      setTimeout(function() {
        in_throttle = false;
      }, limit || 100);
    }
  };
}
//delay function Waits until the user stops triggering the function for a certain time, then runs it.
// if i removed it The function would run on every single event — e.g., typing each letter triggers the function immediately, which can be slow or spammy.
//limit_function Lets the function run at most once every X milliseconds, no matter how many times the event happens.
//if i removed it The function would run continuously for every small event, which can make the page lag or crash for heavy operations.
//(both are self study and not in the sessions)

function get_storage(key, default_value) {
  try {
    var stored = localStorage.getItem(key);
    return stored !== null ? stored : default_value;
  } catch (e) {
    return default_value;
  }
}

function save_storage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn('Storage error');
  }
}

function check_egyptian_phone(phone) {
  var clean = phone.replace(/[\s\-\(\)]/g, '');
  var patterns = [
    /^01[0-2,5]{1}[0-9]{8}$/,
    /^\+201[0-2,5]{1}[0-9]{8}$/,
    /^00201[0-2,5]{1}[0-9]{8}$/
  ];
  
  for (var i = 0; i < patterns.length; i++) {
    if (patterns[i].test(clean)) {
      return true;
    }
  }
  return false;
}
function setup_dark_light_mode() {
  var button = document.getElementById('theme-toggle-button');
  var html = document.documentElement;
  var saved = get_storage('theme', null);
  var prefers_dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme = saved || (prefers_dark ? 'dark' : 'light');

  function set_mode(mode) {
    if (mode === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    if (button) {
      button.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
    }
    save_storage('theme', mode);
  }

  function switch_mode() {
    var current = html.classList.contains('dark') ? 'dark' : 'light';
    var new_mode = current === 'dark' ? 'light' : 'dark';
    set_mode(new_mode);
  }

  set_mode(theme);

  if (button) {
    button.addEventListener('click', switch_mode);
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
    if (!get_storage('theme', null)) {
      set_mode(e.matches ? 'dark' : 'light');
    }
  });
}

//matchMedia Detects the user’s System theme preference (dark/light) I put it because i self study it
// Not in the sessions but nice to have.
function setup_navigation() {
  var header = document.getElementById('header');
  var links = document.querySelectorAll('a[href^="#"]');
  var sections = document.querySelectorAll('section[id]');

  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function(e) {
      var href = this.getAttribute('href');
      if (href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        var target = document.querySelector(href);
        if (target) {
          var header_height = header ? header.offsetHeight : 80;
          var element_top = target.getBoundingClientRect().top;
          var scroll_to = element_top + window.pageYOffset - header_height;
          window.scrollTo({
            top: scroll_to,
            behavior: 'smooth'
          });
        }
      }
    });
  }

  function handle_scroll() {
    var scroll = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      if (scroll > 50) {
        header.classList.add('shadow-lg');
      } else {
        header.classList.remove('shadow-lg');
      }
    }
  }

  function update_active_link() {
    var scroll_position = window.pageYOffset + 150;
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      var section_top = section.offsetTop;
      var section_height = section.offsetHeight;
      var section_id = section.getAttribute('id');
      
      if (scroll_position >= section_top && scroll_position < section_top + section_height) {
        for (var j = 0; j < links.length; j++) {
          var link = links[j];
          var href = link.getAttribute('href');
          if (href === '#' + section_id) {
            link.classList.add('!text-primary');
          } else {
            link.classList.remove('!text-primary');
          }
        }
      }
    }
  }

  window.addEventListener('scroll', limit_function(function() {
    handle_scroll();
    update_active_link();
  }, 100));
}
function setup_scroll_top_button() {
  var button = document.getElementById('scroll-to-top');
  if (!button) return;

  window.addEventListener('scroll', limit_function(function() {
    if (window.pageYOffset > 300) {
      button.classList.remove('opacity-0', 'invisible');
      button.classList.add('opacity-100', 'visible');
    } else {
      button.classList.add('opacity-0', 'invisible');
      button.classList.remove('opacity-100', 'visible');
    }
  }, 100));

  button.addEventListener('click', function() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
function setup_portfolio_filter() {
  var filters = document.querySelectorAll('.portfolio-filter');
  var items = document.querySelectorAll('.portfolio-item');
  
  if (filters.length === 0 || items.length === 0) return;

  for (var i = 0; i < items.length; i++) {
    items[i].style.opacity = '1';
    items[i].style.transform = 'scale(1)';
    items[i].style.display = 'block';
  }

  function filter_projects(category) {
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var item_category = item.getAttribute('data-category');
      
      if (category === 'all' || item_category === category) {
        item.style.display = 'block';
        (function(element, index) {
          setTimeout(function() {
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
          }, index * 50);
        })(item, i);
      } else {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.8)';
        (function(element) {
          setTimeout(function() {
            element.style.display = 'none';
          }, 300);
        })(item);
      }
    }
  }

  function update_active_filter(active_filter) {
    for (var i = 0; i < filters.length; i++) {
      var filter = filters[i];
      filter.classList.remove('active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white');
      filter.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
      filter.setAttribute('aria-pressed', 'false');
    }
    active_filter.classList.add('active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white');
    active_filter.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
    active_filter.setAttribute('aria-pressed', 'true');
  }

  for (var i = 0; i < filters.length; i++) {
    filters[i].addEventListener('click', function() {
      var category = this.getAttribute('data-filter');
      filter_projects(category);
      update_active_filter(this);
    });
  }
}
function setup_testimonials_slider() {
  var container = document.getElementById('testimonials-carousel');
  var prev_button = document.getElementById('prev-testimonial');
  var next_button = document.getElementById('next-testimonial');
  var dots = document.querySelectorAll('.carousel-indicator');
  
  if (!container) return;
  
  var cards = container.querySelectorAll('.testimonial-card');
  if (cards.length === 0) return;
  
  var current_slide = 0;
  var cards_visible = 1;
  var max_slide = 0;
  var is_moving = false;
  var auto_timer = null;
  var touch_start = 0;
  var touch_end = 0;

  function update_cards_count() {
    var width = window.innerWidth;
    var new_count;
    
    if (width >= 1024) {
      new_count = 3;
    } else if (width >= 640) {
      new_count = 2;
    } else {
      new_count = 1;
    }
    
    if (cards_visible !== new_count) {
      cards_visible = new_count;
      max_slide = Math.max(0, cards.length - cards_visible);
      if (current_slide > max_slide) {
        current_slide = max_slide;
      }
    }
  }

  function update_slider(animate) {
    if (animate) {
      is_moving = true;
    }
    
    var first_card = cards[0];
    var card_width = first_card.offsetWidth;
    var container_style = window.getComputedStyle(container);
    var gap = parseInt(container_style.gap) || 32;
    var offset = current_slide * (card_width + gap);
    
    container.style.transition = animate ? 'transform 0.5s ease-in-out' : 'none';
    container.style.transform = 'translateX(' + offset + 'px)';
    
    update_dots();
    
    if (animate) {
      setTimeout(function() {
        is_moving = false;
      }, 500);
    }
  }

  function update_dots() {
    if (dots.length === 0) return;
    var dot_index = Math.floor(current_slide / cards_visible);
    
    for (var i = 0; i < dots.length; i++) {
      if (i === dot_index) {
        dots[i].classList.add('bg-accent', 'w-8');
        dots[i].classList.remove('bg-slate-400', 'dark:bg-slate-600');
        dots[i].setAttribute('aria-selected', 'true');
      } else {
        dots[i].classList.remove('bg-accent', 'w-8');
        dots[i].classList.add('bg-slate-400', 'dark:bg-slate-600');
        dots[i].setAttribute('aria-selected', 'false');
      }
    }
  }

  function next_slide() {
    if (is_moving) return;
    current_slide++;
    if (current_slide > max_slide) {
      current_slide = 0;
    }
    update_slider(true);
  }

  function prev_slide() {
    if (is_moving) return;
    current_slide--;
    if (current_slide < 0) {
      current_slide = max_slide;
    }
    update_slider(true);
  }

  function go_to_slide(index) {
    if (is_moving || index === current_slide) return;
    if (index < 0 || index > max_slide) return;
    current_slide = index;
    update_slider(true);
  }

  function handle_swipe() {
    var difference = touch_start - touch_end;
    var threshold = 50;
    if (Math.abs(difference) > threshold) {
      if (difference > 0) {
        next_slide();
      } else {
        prev_slide();
      }
    }
  }

  function start_auto_play() {
    stop_auto_play();
    auto_timer = setInterval(next_slide, 5000);
  }

  function stop_auto_play() {
    if (auto_timer) {
      clearInterval(auto_timer);
      auto_timer = null;
    }
  }

  update_cards_count();
  window.addEventListener('resize', delay_function(function() {
    update_cards_count();
    update_slider(false);
  }, 200));

  if (prev_button) {
    prev_button.addEventListener('click', function(e) {
      e.preventDefault();
      prev_slide();
    });
  }

  if (next_button) {
    next_button.addEventListener('click', function(e) {
      e.preventDefault();
      next_slide();
    });
  }

  for (var i = 0; i < dots.length; i++) {
    (function(index) {
      dots[index].addEventListener('click', function(e) {
        e.preventDefault();
        go_to_slide(index);
      });
    })(i);
  }

  container.addEventListener('touchstart', function(e) {
    touch_start = e.changedTouches[0].screenX;
  }, { passive: true });

  container.addEventListener('touchend', function(e) {
    touch_end = e.changedTouches[0].screenX;
    handle_swipe();
  }, { passive: true });

  update_slider(false);
  start_auto_play();

  container.addEventListener('mouseenter', stop_auto_play);
  container.addEventListener('mouseleave', start_auto_play);
}
function setup_custom_dropdowns() {
  var dropdowns = document.querySelectorAll('.custom-select');
  if (dropdowns.length === 0) return;

  function close_all_dropdowns(except) {
    for (var i = 0; i < dropdowns.length; i++) {
      if (dropdowns[i] !== except) {
        var wrapper = dropdowns[i].closest('.custom-select-wrapper');
        var options = wrapper.querySelector('.custom-options');
        var icon = dropdowns[i].querySelector('i');
        options.classList.add('hidden');
        icon.classList.remove('rotate-180');
        dropdowns[i].setAttribute('aria-expanded', 'false');
      }
       }
   }

  for (var i = 0; i < dropdowns.length; i++) {
    (function(dropdown) {
      var wrapper = dropdown.closest('.custom-select-wrapper');
      var options = wrapper.querySelector('.custom-options');
      var selected_text = dropdown.querySelector('.selected-text');
      var icon = dropdown.querySelector('i');
      var name = dropdown.getAttribute('data-name');

      dropdown.addEventListener('click', function(e) {
        e.stopPropagation();
        close_all_dropdowns(dropdown);
        options.classList.toggle('hidden');
        icon.classList.toggle('rotate-180');
        var is_open = !options.classList.contains('hidden');
        dropdown.setAttribute('aria-expanded', is_open);
      });

      dropdown.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dropdown.click();
        } else if (e.key === 'Escape') {
          options.classList.add('hidden');
          icon.classList.remove('rotate-180');
          dropdown.setAttribute('aria-expanded', 'false');
        }
      });

      var option_elements = options.querySelectorAll('.custom-option');
      for (var j = 0; j < option_elements.length; j++) {
        (function(option) {
          option.addEventListener('click', function(e) {
            e.stopPropagation();
            var value = option.getAttribute('data-value');
            selected_text.textContent = value;
            selected_text.classList.remove('text-slate-500', 'dark:text-slate-400');
            selected_text.classList.add('text-slate-800', 'dark:text-white');

            var hidden_input = wrapper.querySelector('input[name="' + name + '"]');
            if (!hidden_input) {
              hidden_input = document.createElement('input');
              hidden_input.type = 'hidden';
              hidden_input.name = name;
              wrapper.appendChild(hidden_input);
            }
            hidden_input.value = value;

            options.classList.add('hidden');
            icon.classList.remove('rotate-180');
            dropdown.setAttribute('aria-expanded', 'false');
          });

          option.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              option.click();
            }
          });
        })(option_elements[j]);
      }
    })(dropdowns[i]);
  }

  document.addEventListener('click', function() {
    close_all_dropdowns();
  });
}
function setup_contact_form() {
  var form = document.querySelector('#contact form');
  if (!form) return;

  function show_message(message, type) {
    var existing = document.querySelector('.form-notification');
    if (existing) {
      existing.remove();
    }

    var notification = document.createElement('div');
    notification.className = 'form-notification fixed top-24 left-1/2 transform -translate-x-1/2 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 max-w-md ' + 
      (type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white');

    notification.innerHTML = '<i class="fa-solid ' + (type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle') + 
      ' text-2xl"></i><span class="font-bold text-right">' + message + '</span>';

    document.body.appendChild(notification);

    setTimeout(function() {
      notification.style.animation = 'slideDown 0.3s ease-out forwards';
    }, 10);

    setTimeout(function() {
      notification.style.animation = 'slideUp 0.3s ease-out forwards';
      setTimeout(function() {
        notification.remove();
      }, 300);
    }, 5000);
  }

  function validate_phone_field(phone_input) {
    var phone = phone_input.value.trim();
    var existing_error = phone_input.parentElement.querySelector('.error-message');
    if (existing_error) existing_error.remove();
    
    if (phone && !check_egyptian_phone(phone)) {
      phone_input.classList.add('border-red-500', 'focus:border-red-500');
      var error_message = document.createElement('p');
      error_message.className = 'error-message text-red-500 text-sm mt-2';
      error_message.textContent = 'رقم الهاتف المصري غير صحيح. يجب أن يبدأ بـ 01 ويتكون من 11 رقم';
      phone_input.parentElement.appendChild(error_message);
      return false;
    } else {
      phone_input.classList.remove('border-red-500', 'focus:border-red-500');
      return true;
    }
  }

  var phone_input = form.querySelector('#phone');
  if (phone_input) {
    phone_input.addEventListener('blur', function() {
      validate_phone_field(phone_input);
    });

    phone_input.addEventListener('input', function() {
      phone_input.classList.remove('border-red-500', 'focus:border-red-500');
      var error_message = phone_input.parentElement.querySelector('.error-message');
      if (error_message) error_message.remove();
    });
  }

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    var form_data = new FormData(form);
    var data = {};
    for (var pair of form_data.entries()) {
      data[pair[0]] = pair[1];
    }
    // the FormData built in function  makes me Grab all input values from a form automatically if i removed it the whole form code  break
    // because it stores all the inputs in the form (Not in the sessions Self-study)

    var project_type_input = form.querySelector('input[name="project-type"]');
    var budget_input = form.querySelector('input[name="budget"]');
    if (project_type_input) data['project-type'] = project_type_input.value;
    if (budget_input) data.budget = budget_input.value;

    if (!data['full-name'] || !data['email'] || !data['project-details']) {
      show_message('الرجاء ملء جميع الحقول المطلوبة', 'error');
      return;
    }

    var email_pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email_pattern.test(data.email)) {
      show_message('الرجاء إدخال بريد إلكتروني صحيح', 'error');
      return;
    }

    if (data.phone && data.phone.trim() !== '') {
      if (!check_egyptian_phone(data.phone)) {
        show_message('رقم الهاتف المصري غير صحيح. يجب أن يبدأ بـ 01 ويتكون من 11 رقم', 'error');
        if (phone_input) {
          validate_phone_field(phone_input);
          phone_input.focus();
        }
        return;
      }
    }

    var submit_button = form.querySelector('button[type="submit"]');
    var original_text = submit_button.innerHTML;
    submit_button.disabled = true;
    submit_button.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> جاري الإرسال...';

    setTimeout(function() {
      show_message('تم إرسال رسالتك بنجاح! سأتواصل معك قريباً.', 'success');
      form.reset();

      var custom_dropdowns = form.querySelectorAll('.custom-select .selected-text');
      for (var i = 0; i < custom_dropdowns.length; i++) {
        custom_dropdowns[i].textContent = 'اختر...';
        custom_dropdowns[i].classList.add('text-slate-500', 'dark:text-slate-400');
        custom_dropdowns[i].classList.remove('text-slate-800', 'dark:text-white');
      }

      var hidden_inputs = form.querySelectorAll('input[type="hidden"]');
      for (var i = 0; i < hidden_inputs.length; i++) {
        hidden_inputs[i].remove();
      }

      submit_button.disabled = false;
      submit_button.innerHTML = original_text;
    }, 2000);
  });
}
function setup_settings_panel() {
  var panel = document.getElementById('settings-sidebar');
  var toggle_button = document.getElementById('settings-toggle');
  var close_button = document.getElementById('close-settings');
  var reset_button = document.getElementById('reset-settings');
  var font_buttons = document.querySelectorAll('.font-option');
  
  if (!panel) return;

  function open_panel() {
    panel.classList.remove('translate-x-full');
    toggle_button.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
  }

  function close_panel() {
    panel.classList.add('translate-x-full');
    toggle_button.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }

  function toggle_panel() {
    var is_open = !panel.classList.contains('translate-x-full');
    if (is_open) {
      close_panel();
    } else {
      open_panel();
    }
  }

  if (toggle_button) {
    toggle_button.addEventListener('click', toggle_panel);
  }

  if (close_button) {
    close_button.addEventListener('click', close_panel);
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !panel.classList.contains('translate-x-full')) {
      close_panel();
    }
  });

  document.addEventListener('click', function(e) {
    if (!panel.contains(e.target) && !toggle_button.contains(e.target) && 
        !panel.classList.contains('translate-x-full')) {
      close_panel();
    }
  });

  function change_font(font_button) {
    var font = font_button.getAttribute('data-font');
    for (var i = 0; i < font_buttons.length; i++) {
      font_buttons[i].classList.remove('active');
      font_buttons[i].setAttribute('aria-checked', 'false');
    }
    font_button.classList.add('active');
    font_button.setAttribute('aria-checked', 'true');
    document.body.className = document.body.className.replace(/font-\w+/g, '');
    document.body.classList.add('font-' + font);
    save_storage('font', font);
  }

  for (var i = 0; i < font_buttons.length; i++) {
    (function(button) {
      button.addEventListener('click', function() {
        change_font(button);
      });
    })(font_buttons[i]);
  }

  function setup_color_picker() {
    var colors_grid = document.getElementById('theme-colors-grid');
    if (!colors_grid) return;

    var colors = [
      { name: 'Indigo', primary: '#6366f1', secondary: '#8b5cf6', accent: '#a855f7' },
      { name: 'Blue', primary: '#3b82f6', secondary: '#0ea5e9', accent: '#06b6d4' },
      { name: 'Emerald', primary: '#10b981', secondary: '#059669', accent: '#14b8a6' },
      { name: 'Rose', primary: '#f43f5e', secondary: '#ec4899', accent: '#d946ef' },
      { name: 'Orange', primary: '#f97316', secondary: '#fb923c', accent: '#fbbf24' },
      { name: 'Purple', primary: '#9333ea', secondary: '#a855f7', accent: '#c084fc' },
      { name: 'Cyan', primary: '#06b6d4', secondary: '#0891b2', accent: '#0e7490' },
      { name: 'Pink', primary: '#ec4899', secondary: '#f472b6', accent: '#f9a8d4' }
    ];

    var html = '';
    for (var i = 0; i < colors.length; i++) {
      var color = colors[i];
      html += '<button class="color-option w-full aspect-square rounded-xl relative overflow-hidden transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary group" ' +
        'data-primary="' + color.primary + '" data-secondary="' + color.secondary + '" data-accent="' + color.accent + '" data-name="' + color.name + '" ' +
        'aria-label="تغيير إلى لون ' + color.name + '" type="button">' +
        '<div class="absolute inset-0 bg-gradient-to-br" style="background: linear-gradient(135deg, ' + color.primary + ' 0%, ' + color.secondary + ' 50%, ' + color.accent + ' 100%);"></div>' +
        '<div class="absolute inset-0 flex items-center justify-center opacity-0 group-[.active]:opacity-100 bg-black/20 transition-opacity">' +
        '<i class="fa-solid fa-check-circle text-white text-2xl"></i></div></button>';
    }
    colors_grid.innerHTML = html;

    var color_buttons = colors_grid.querySelectorAll('.color-option');
    
    function change_color(color_button) {
      var primary = color_button.getAttribute('data-primary');
      var secondary = color_button.getAttribute('data-secondary');
      var accent = color_button.getAttribute('data-accent');
      var name = color_button.getAttribute('data-name');

      document.documentElement.style.setProperty('--color-primary', primary);
      document.documentElement.style.setProperty('--color-secondary', secondary);
      document.documentElement.style.setProperty('--color-accent', accent);

      for (var i = 0; i < color_buttons.length; i++) {
        color_buttons[i].classList.remove('active');
      }
      color_button.classList.add('active');

      save_storage('themeColor', JSON.stringify({ primary: primary, secondary: secondary, accent: accent, name: name }));
    }

    for (var i = 0; i < color_buttons.length; i++) {
      (function(button) {
        button.addEventListener('click', function() {
          change_color(button);
        });
      })(color_buttons[i]);
    }
  }

  function load_saved_settings() {
    var saved_font = get_storage('font', 'tajawal');
    for (var i = 0; i < font_buttons.length; i++) {
      if (font_buttons[i].getAttribute('data-font') === saved_font) {
        change_font(font_buttons[i]);
        break;
      }
    }

    var saved_color = get_storage('themeColor', null);
    if (saved_color) {
      try {
        var color = JSON.parse(saved_color);
        document.documentElement.style.setProperty('--color-primary', color.primary);
        document.documentElement.style.setProperty('--color-secondary', color.secondary);
        document.documentElement.style.setProperty('--color-accent', color.accent);

        var color_buttons = document.querySelectorAll('.color-option');
        for (var i = 0; i < color_buttons.length; i++) {
          if (color_buttons[i].getAttribute('data-name') === color.name) {
            color_buttons[i].classList.add('active');
            break;
          }
        }
      } catch (e) {
        console.warn('Color load error');
      }
    } else {
      var first_color = document.querySelector('.color-option');
      if (first_color) {
        first_color.classList.add('active');
      }
    }
  }

  if (reset_button) {
    reset_button.addEventListener('click', function() {
      if (!confirm('هل أنت متأكد من إعادة ضبط جميع الإعدادات؟')) {
        return;
      }

      try {
        localStorage.removeItem('font');
        localStorage.removeItem('themeColor');
        localStorage.removeItem('theme');
      } catch (e) {
        console.warn('Clear error');
      }

      //try catch used to see if i removed font themeColor or Theme if there is an error it will warn that there is an errror 
      // (self-study not in the sessions)

      document.body.className = document.body.className.replace(/font-\w+/g, '');
      document.body.classList.add('font-tajawal');

      for (var i = 0; i < font_buttons.length; i++) {
        var font = font_buttons[i].getAttribute('data-font');
        if (font === 'tajawal') {
          font_buttons[i].classList.add('active');
          font_buttons[i].setAttribute('aria-checked', 'true');
        } else {
          font_buttons[i].classList.remove('active');
          font_buttons[i].setAttribute('aria-checked', 'false');
        }
      }

      document.documentElement.style.removeProperty('--color-primary');
      document.documentElement.style.removeProperty('--color-secondary');
      document.documentElement.style.removeProperty('--color-accent');

      var color_buttons = document.querySelectorAll('.color-option');
      for (var i = 0; i < color_buttons.length; i++) {
        color_buttons[i].classList.remove('active');
      }
      if (color_buttons[0]) {
        color_buttons[0].classList.add('active');
      }

      document.documentElement.classList.remove('dark');

      var notification = document.createElement('div');
      notification.className = 'fixed top-24 left-1/2 transform -translate-x-1/2 z-[100] px-6 py-4 rounded-xl shadow-2xl bg-green-500 text-white flex items-center gap-3';
      notification.innerHTML = '<i class="fa-solid fa-check-circle text-2xl"></i><span class="font-bold">تم إعادة ضبط الإعدادات بنجاح</span>';
      document.body.appendChild(notification);
      setTimeout(function() {
        notification.remove();
      }, 3000);
    });
  }

  setup_color_picker();
  load_saved_settings();
}
function add_custom_styles() {
  var style = document.createElement('style');
  style.textContent = '@keyframes slideInRight{from{opacity:0;transform:translateX(-50px)}to{opacity:1;transform:translateX(0)}}' +
    '@keyframes slideInLeft{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:translateX(0)}}' +
    '@keyframes slideDown{from{opacity:0;transform:translate(-50%,-20px)}to{opacity:1;transform:translate(-50%,0)}}' +
    '@keyframes slideUp{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-20px)}}' +
    '.animate-slide-down{animation:slideDown 0.3s ease-out forwards}' +
    '@keyframes gradient{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}' +
    '.animate-gradient{animation:gradient 8s ease infinite}' +
    '.portfolio-item{transition:opacity 0.3s ease,transform 0.3s ease}' +
    '*{transition-property:background-color,border-color,color,fill,stroke;transition-timing-function:cubic-bezier(0.4,0,0.2,1);transition-duration:300ms}' +
    '.bg-linear-to-r{background-image:linear-gradient(to left,var(--tw-gradient-stops))}' +
    '.bg-linear-to-l{background-image:linear-gradient(to right,var(--tw-gradient-stops))}' +
    '.bg-linear-to-br{background-image:linear-gradient(to top left,var(--tw-gradient-stops))}' +
    '.bg-linear-to-t{background-image:linear-gradient(to bottom,var(--tw-gradient-stops))}' +
    '.bg-linear-to-b{background-image:linear-gradient(to top,var(--tw-gradient-stops))}' +
    '.from-primary{--tw-gradient-from:var(--color-primary,#6366f1);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to,rgba(99,102,241,0))}' +
    '.to-secondary{--tw-gradient-to:var(--color-secondary,#8b5cf6)}' +
    '.via-secondary{--tw-gradient-stops:var(--tw-gradient-from),var(--color-secondary,#8b5cf6),var(--tw-gradient-to,rgba(139,92,246,0))}' +
    '.to-accent{--tw-gradient-to:var(--color-accent,#a855f7)}' +
    '.via-accent{--tw-gradient-stops:var(--tw-gradient-from),var(--color-accent,#a855f7),var(--tw-gradient-to,rgba(168,85,247,0))}' +
    '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}' +
    '.focus\\:not-sr-only:focus{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:normal}';
  document.head.appendChild(style);
}
document.addEventListener('DOMContentLoaded', function() {
  add_custom_styles();
  setup_dark_light_mode();
  setup_navigation();
  setup_scroll_top_button();
  setup_portfolio_filter();
  setup_testimonials_slider();
  setup_custom_dropdowns();
  setup_contact_form();
  setup_settings_panel();
  setup_scroll_animations();
  
  setTimeout(function() {
    document.body.classList.add('loaded');
  }, 100);
});
