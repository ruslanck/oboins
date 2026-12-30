using NAudio.CoreAudioApi;
using System.Diagnostics;
using Windows.Media;
using Windows.Media.Control;
using Windows.Storage.Streams;
using Session = Windows.Media.Control.GlobalSystemMediaTransportControlsSession;
using Status = Windows.Media.Control.GlobalSystemMediaTransportControlsSessionPlaybackStatus;

sealed class Player
{
    readonly GlobalSystemMediaTransportControlsSessionManager manager;
    readonly object gate = new();
    Session? session;
    string id = "", title = "", artist = "", artwork = "", app = "";
    bool refresh = true, localRepeat;
    int artId;
    DateTime nextMetadata, nextVolume, lastLoop;
    double? volume;
    public Player(GlobalSystemMediaTransportControlsSessionManager m) { manager=m; }
    public static bool Yandex(string s) => s.Equals("ru.yandex.desktop.music",StringComparison.OrdinalIgnoreCase) ||
        s.Contains("YandexMusic",StringComparison.OrdinalIgnoreCase) || s.Contains("Яндекс Музыка",StringComparison.OrdinalIgnoreCase);
    static string AppName(string s) => Yandex(s) ? "Яндекс Музыка" :
        s.Contains("spotify",StringComparison.OrdinalIgnoreCase) ? "Spotify" :
        s.Contains("chrome",StringComparison.OrdinalIgnoreCase) ? "Chrome" :
        s.Contains("msedge",StringComparison.OrdinalIgnoreCase) ? "Edge" : "Музыка Windows";
    static string Clean(string? s) => string.Concat((s??"").Where(c=>!char.IsControl(c)).Take(256)).Trim();
    static bool Playing(Session s) => s.GetPlaybackInfo()?.PlaybackStatus==Status.Playing;
    Session? Pick()
    {
        var all=manager.GetSessions();
        var current=manager.GetCurrentSession();
        return all.FirstOrDefault(x=>Yandex(x.SourceAppUserModelId)&&Playing(x))
            ?? all.FirstOrDefault(x=>Yandex(x.SourceAppUserModelId))
            ?? current ?? all.FirstOrDefault(Playing) ?? all.FirstOrDefault();
    }
    void Changed(Session s,MediaPropertiesChangedEventArgs args){lock(gate)refresh=true;}
    void Use(Session? s)
    {
        if(session==s)return;
        if(session!=null)try{session.MediaPropertiesChanged-=Changed;}catch{}
        session=s; id=s?.SourceAppUserModelId??"";app=AppName(id);
        if(s!=null)s.MediaPropertiesChanged+=Changed;
        refresh=true;nextVolume=DateTime.MinValue;volume=null;
        title=artist=artwork="";artId++;localRepeat=false;
    }
    async Task Metadata(Session s)
    {
        lock(gate){
            if(!refresh&&DateTime.UtcNow<nextMetadata)return;
            refresh=false;nextMetadata=DateTime.UtcNow.AddSeconds(12);
        }
        var m=await s.TryGetMediaPropertiesAsync().AsTask().WaitAsync(TimeSpan.FromSeconds(3));
        string image="";
        if(m.Thumbnail!=null)try{
            using var stream=await m.Thumbnail.OpenReadAsync().AsTask().WaitAsync(TimeSpan.FromSeconds(3));
            if(stream.Size is >0 and <=8388608){
                using var reader=new DataReader(stream.GetInputStreamAt(0));
                var n=await reader.LoadAsync((uint)stream.Size);
                var b=new byte[n];reader.ReadBytes(b);
                var type=b.Length>4 && b[0]==0xff && b[1]==0xd8 ? "jpeg":
                    b.Length>4 && b[0]==137 && b[1]==80 ? "png":
                    b.Length>12 && b[0]==82 && b[8]==87 ? "webp":"";
                if(type!="")image="data:image/"+type+";base64,"+Convert.ToBase64String(b);
            }
        }catch{}
        var newTitle=Clean(m.Title);var newArtist=Clean(m.Artist);
        if(title!=newTitle||artist!=newArtist) localRepeat=false;
        title=newTitle;artist=newArtist;
        if(image!=artwork){artwork=image;artId++;}
        if(image=="")nextMetadata=DateTime.UtcNow.AddSeconds(3);
    }
    // Only the selected player's mixer session. Never adjust the device master level.
    double? Mixer(double? set=null)
    {
        if(id=="")return null;
        using var devices=new MMDeviceEnumerator();
        using var device=devices.GetDefaultAudioEndpoint(DataFlow.Render,Role.Multimedia);
        var sessions=device.AudioSessionManager.Sessions;
        double? result=null;
        for(int i=0;i<sessions.Count;i++){
            using var ch=sessions[i];
            var pid=(int)ch.GetProcessID;
            if(pid<=0||ch.IsSystemSoundsSession)continue;
            try{
                using var proc=Process.GetProcessById(pid);
                var name=proc.ProcessName;
                bool match=Yandex(id)?Yandex(name):
                    id.Equals(name+".exe",StringComparison.OrdinalIgnoreCase) ||
                    id.Equals(name,StringComparison.OrdinalIgnoreCase) ||
                    (app=="Spotify" && name.Equals("Spotify",StringComparison.OrdinalIgnoreCase));
                if(!match)continue;
                var level=ch.SimpleAudioVolume;
                if(level==null)continue;
                if(set.HasValue)level.Volume=(float)Math.Clamp(set.Value,0,1);
                result=level.Volume;
                if(set==null&&ch.State==NAudio.CoreAudioApi.Interfaces.AudioSessionState.AudioSessionStateActive)break;
            }catch(ArgumentException){}
        }
        return result;
    }
    static (double pos,double length) Clock(Session s)
    {
        var d=s.GetTimelineProperties();
        double len=(d.EndTime-d.StartTime).TotalSeconds;
        if(len<=0||len>864000)return (0,0);
        var p=(d.Position-d.StartTime).TotalSeconds;
        var age=(DateTimeOffset.UtcNow-d.LastUpdatedTime).TotalSeconds;
        if(Playing(s)&&age>=0&&age<len+30)p+=age*(s.GetPlaybackInfo().PlaybackRate??1);
        return (Math.Clamp(p,0,len),len);
    }
    public int ArtId=>artId;
    public string Artwork=>artwork;
    public async Task<object> Read()
    {
        var s=Pick();
        Use(s);
        if(s==null)return new {kind="idle",artId};
        await Metadata(s);
        var info=s.GetPlaybackInfo();var c=info.Controls;
        bool playing=info.PlaybackStatus==Status.Playing;
        var (pos,length)=Clock(s);
        if(nextVolume<=DateTime.UtcNow){
            nextVolume=DateTime.UtcNow.AddSeconds(2);
            try{volume=Mixer();}catch{volume=null;}
        }
        if(localRepeat&&playing&&length>2&&pos>=length-.45&&DateTime.UtcNow>lastLoop.AddSeconds(1)){
            lastLoop=DateTime.UtcNow;
            if(!await s.TryChangePlaybackPositionAsync(s.GetTimelineProperties().StartTime.Ticks))localRepeat=false;
        }
        return new {kind="media",title,artist,app,artId,playing,pos,length,volume,
            repeat=localRepeat||info.AutoRepeatMode==MediaPlaybackAutoRepeatMode.Track,
            seek=c.IsPlaybackPositionEnabled&&length>0,canRepeat=c.IsRepeatEnabled||(c.IsPlaybackPositionEnabled&&length>2),
            prev=c.IsPreviousEnabled,next=c.IsNextEnabled,play=c.IsPlayPauseToggleEnabled||c.IsPlayEnabled||c.IsPauseEnabled};
    }
    public async Task<bool> Command(string key,double value)
    {
        var s=session;
        if(s==null||s!=Pick())return false;
        var info=s.GetPlaybackInfo();var c=info.Controls;
        switch(key){
            case "play":return c.IsPlayPauseToggleEnabled?await s.TryTogglePlayPauseAsync():
                Playing(s)?await s.TryPauseAsync():await s.TryPlayAsync();
            case "prev":localRepeat=false;return c.IsPreviousEnabled&&await s.TrySkipPreviousAsync();
            case "next":localRepeat=false;return c.IsNextEnabled&&await s.TrySkipNextAsync();
            case "seek" when c.IsPlaybackPositionEnabled:
                var d=s.GetTimelineProperties();
                if(d.EndTime<=d.StartTime)return false;
                return await s.TryChangePlaybackPositionAsync(d.StartTime.Ticks+(long)((d.EndTime-d.StartTime).Ticks*value));
            case "volume":volume=Mixer(value);return volume.HasValue;
            case "repeat":
                if(c.IsRepeatEnabled)return await s.TryChangeAutoRepeatModeAsync(info.AutoRepeatMode==MediaPlaybackAutoRepeatMode.Track?
                    MediaPlaybackAutoRepeatMode.None:MediaPlaybackAutoRepeatMode.Track);
                if(c.IsPlaybackPositionEnabled&&Clock(s).length>2){localRepeat=!localRepeat;return true;}
                return false;
            default:return false;
        }
    }
}
