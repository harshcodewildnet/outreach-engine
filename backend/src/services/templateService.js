const handlebars = require('handlebars');
const fs = require('fs');
const path = require('path');

class TemplateService {
  constructor() {
    this.templates = {};
    this.loadDefaultTemplate();
  }

  loadDefaultTemplate() {
    try {
      const templatePath = path.join(__dirname, '../templates/default.hbs');
      const source = fs.readFileSync(templatePath, 'utf8');
      this.templates['default'] = handlebars.compile(source);
    } catch (error) {
      console.error(`[TemplateService] Error loading default template:`, error);
      // Basic fallback if file read fails
      this.templates['default'] = handlebars.compile('{{{body}}}');
    }
  }

  render(templateName = 'default', context) {
    const template = this.templates[templateName] || this.templates['default'];
    
    // Check if the body itself needs rendering (if it contains {{variables}})
    if (context.body && context.body.includes('{{')) {
      const bodyTemplate = handlebars.compile(context.body);
      context.body = bodyTemplate(context.templateData || {});
    }

    return template(context);
  }
}

module.exports = new TemplateService();
