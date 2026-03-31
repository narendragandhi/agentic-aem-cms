describe('Playground', () => {
  it('runs a sandbox prompt', () => {
    cy.visit('/');
    cy.get('[data-testid="prompt-input"]').type('Find all pages modified in the last 7 days');
    cy.get('[data-testid="run-prompt"]').click();

    cy.contains('Results').should('be.visible');
    cy.contains('No results yet. Run a prompt to see results here.').should('not.exist');
  });
});
