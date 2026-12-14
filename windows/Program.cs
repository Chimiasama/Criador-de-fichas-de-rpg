using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        bool smoke = args.Contains("--test");
        using var appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        using var window = new Form {
            Text = "Forja de Fichas", WindowState = FormWindowState.Maximized,
            MinimumSize = new Size(800, 600), Icon = appIcon
        };
        var browser = new WebView2 { Dock = DockStyle.Fill };
        window.Controls.Add(browser);
        window.Shown += async (_, _) =>
        {
            try
            {
                var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "ForjaDeFichas", smoke ? "Teste" : "Perfil");
                var environment = await CoreWebView2Environment.CreateAsync(null, profile);
                await browser.EnsureCoreWebView2Async(environment);
                var web = browser.CoreWebView2;
                web.SetVirtualHostNameToFolderMapping("forja.example", Path.Combine(AppContext.BaseDirectory, "site"),
                    CoreWebView2HostResourceAccessKind.DenyCors);
                web.NavigationStarting += (_, e) => e.Cancel = !e.Uri.StartsWith("https://forja.example/");
                web.Navigate("https://forja.example/index.html");
                if (smoke)
                {
                    for (int i = 0; i < 100; i++)
                    {
                        await Task.Delay(300);
                        if (await web.ExecuteScriptAsync("Boolean(document.querySelector('header'))") == "true")
                        {
                            window.Close();
                            return;
                        }
                    }
                    throw new Exception("O editor não abriu.");
                }
            }
            catch (Exception error)
            {
                if (!smoke) MessageBox.Show("Verifique o Microsoft Edge WebView2. " + error.Message);
                Environment.ExitCode = 1;
                window.Close();
            }
        };
        Application.Run(window);
    }
}
