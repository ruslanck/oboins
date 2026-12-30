using Microsoft.Extensions.Hosting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Net.WebSockets;
using System.Security.Cryptography;
using System.Text.Json;
using Windows.Media.Control;

static class Program
{
    static readonly string Key=Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    static readonly SemaphoreSlim Gate=new(1,1);
    static string address="";
    static int Pair()
    {
        var config=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Lively Wallpaper","Settings.json");
        using var settings=JsonDocument.Parse(File.ReadAllText(config));
        var root=Path.Combine(settings.RootElement.GetProperty("WallpaperDir").GetString()!,"wallpapers");
        int n=0;
        foreach(var folder in Directory.EnumerateDirectories(root)){
            try{
                var infoPath=Path.Combine(folder,"LivelyInfo.json");
                var index=Path.Combine(folder,"index.html");
                if(!File.Exists(infoPath)||!File.Exists(index)||!File.Exists(Path.Combine(folder,"deck.js")))continue;
                using var info=JsonDocument.Parse(File.ReadAllText(infoPath));
                if(info.RootElement.GetProperty("Contact").GetString()!="https://github.com/ruslanck/oboins"||
                   !File.ReadAllText(index).Contains("oboins-pc-v1"))continue;
                if((File.GetAttributes(folder)&FileAttributes.ReparsePoint)!=0)continue;
                var file=Path.Combine(folder,"oboins-link.js");
                var tmp=file+"."+Guid.NewGuid().ToString("N");
                File.WriteAllText(tmp,"window.oboinsLink="+JsonSerializer.Serialize(new{address,key=Key})+";");
                File.Move(tmp,file,true);n++;
            }catch(Exception e) when (e is IOException or JsonException or UnauthorizedAccessException or KeyNotFoundException){}
        }
        return n;
    }
    static async Task Serve(HttpContext ctx, Player player)
    {
        if(!ctx.WebSockets.IsWebSocketRequest||ctx.Request.Host.Host!="127.0.0.1"||
           !ctx.WebSockets.WebSocketRequestedProtocols.Contains("oboins."+Key)){
            ctx.Response.StatusCode=403;return;
        }
        using var ws=await ctx.WebSockets.AcceptWebSocketAsync("oboins."+Key);
        int last=-1;
        var buf=new byte[384];
        var ct=ctx.RequestAborted;
        async Task Reply(object obj) => await ws.SendAsync(JsonSerializer.SerializeToUtf8Bytes(obj),WebSocketMessageType.Text,true,ct);
        try{
            while(ws.State==WebSocketState.Open&&!ct.IsCancellationRequested){
                var r=await ws.ReceiveAsync(new ArraySegment<byte>(buf),ct);
                if(!r.EndOfMessage||r.MessageType!=WebSocketMessageType.Text)break;
                using var msg=JsonDocument.Parse(buf.AsMemory(0,r.Count));
                var k=msg.RootElement.GetProperty("key").GetString();
                if(k==null)break;
                double v=msg.RootElement.TryGetProperty("value",out var val)?val.GetDouble():0;
                if(!double.IsFinite(v)||v<0||v>1)break;
                (int revision,string image,object packet) data;
                await Gate.WaitAsync(ct);
                try{
                    if(k!="read"&&!await player.Command(k,v)){
                        data=(-1,"",new {kind="error"});
                    }else{
                        var status=await player.Read();
                        data=(player.ArtId,player.Artwork,status);
                    }
                }catch{data=(-1,"",new{kind="error"});}
                finally{Gate.Release();}
                if(last!=data.revision&&data.revision>=0){
                    last=data.revision;
                    await Reply(new{kind="cover",src=data.image});
                }
                await Reply(data.packet);
                await Task.Delay(25,ct);
            }
        }catch(Exception e) when(e is WebSocketException or OperationCanceledException or JsonException or IOException or InvalidOperationException or KeyNotFoundException){}
    }
    [STAThread]
    static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        try{
            var m=GlobalSystemMediaTransportControlsSessionManager.RequestAsync().AsTask().GetAwaiter().GetResult();
            var player=new Player(m);
            if(args.Contains("--check")){
                for(int i=0;i<3;i++){
                    var packet=player.Read().GetAwaiter().GetResult();
                    var state=JsonSerializer.SerializeToElement(packet);
                    Console.WriteLine(JsonSerializer.Serialize(new{state=state.EnumerateObject().Where(p=>p.Name!="title"&&p.Name!="artist").ToDictionary(p=>p.Name,p=>p.Value),
                        coverBytes=player.Artwork.Length,hasTitle=state.TryGetProperty("title",out var t)&&t.GetString()!=""}));
                    Thread.Sleep(520);
                }
                return;
            }
            using var unique=new Mutex(true,@"Local\Oboins.Media.v1",out var first);
            if(!first){
                MessageBox.Show("Управление музыкой уже включено. Чтобы подключить новые обои, нажми правой кнопкой на значок Oboins в трее.","Oboins");
                return;
            }
            var builder=WebApplication.CreateSlimBuilder(new WebApplicationOptions{ContentRootPath=AppContext.BaseDirectory,Args=[]});
            builder.Logging.ClearProviders();
            builder.WebHost.ConfigureKestrel(k=>{k.AddServerHeader=false;k.Listen(IPAddress.Loopback,0);});
            var host=builder.Build();
            host.UseWebSockets();
            host.MapGet("/v1",(HttpContext c)=>Serve(c,player));
            host.StartAsync().GetAwaiter().GetResult();
            address=host.Urls.Single().Replace("http://","ws://")+"/v1";
            using var menu=new ContextMenuStrip();
            using var icon=new NotifyIcon{Icon=System.Drawing.Icon.ExtractAssociatedIcon(Environment.ProcessPath!)??SystemIcons.Application,Text="Oboins · Музыка Windows",ContextMenuStrip=menu,Visible=true};
            void Connect(bool notify){
                var count=Pair();
                if(notify||count==0)icon.ShowBalloonTip(2500,"Oboins",count>0?"Подключено обоев — "+count:"Добавь обои в Lively и нажми «Подключить» в трее",ToolTipIcon.Info);
            }
            menu.Items.Add("Подключить обои Lively",null,(_,_)=>Connect(true));
            menu.Items.Add("Выход",null,(_,_)=>Application.ExitThread());
            Connect(false);
            Application.Run();
            icon.Visible=false;
            host.StopAsync(TimeSpan.FromSeconds(1)).GetAwaiter().GetResult();
        }catch(Exception ex){
            if(args.Contains("--check"))Console.Error.WriteLine(ex);
            else MessageBox.Show(ex.Message,"Oboins · Музыка Windows");
            Environment.ExitCode=1;
        }
    }
}
