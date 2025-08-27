describe('FamilyHub app', () => {
  beforeAll(async () => {
    // @ts-ignore
    await device.launchApp();
  });

  it('shows home screen', async () => {
    await expect(element(by.text('Today Overview'))).toBeVisible();
  });
});