(function (global) {
  "use strict";

  /**
   * 여름 믹스테이프 플레이리스트.
   * 음원: assets/music/tracks/*.mp3
   * 커버: assets/music/covers/*.png
   *
   * 이 폴더는 자체 완결형(self-contained)입니다.
   * music-player 폴더 전체를 그대로 옮기거나 정적 호스팅에 올리면
   * 별도 자산 복사 없이 그대로 동작해요.
   */
  global.MUSIC_PLAYLIST = [
    {
      id: "cool",
      artist: "쿨 (COOL)",
      title: "해변의 여인",
      cover: "assets/music/covers/cool.png",
      src: "assets/music/tracks/cool.mp3",
      fileLabel: "01-COOL-해변의여인.mp3",
    },
    {
      id: "deux",
      artist: "듀스 (DEUX)",
      title: "여름 안에서",
      cover: "assets/music/covers/deux.png",
      src: "assets/music/tracks/deux.mp3",
      fileLabel: "02-DEUX-여름안에서.mp3",
    },
    {
      id: "djdoc",
      artist: "DJ DOC",
      title: "여름 이야기",
      cover: "assets/music/covers/djdoc.png",
      src: "assets/music/tracks/djdoc.mp3",
      fileLabel: "03-DJDOC-여름이야기.mp3",
    },
    {
      id: "sistar",
      artist: "씨스타 (SISTAR)",
      title: "Touch My Body",
      cover: "assets/music/covers/sistar.png",
      src: "assets/music/tracks/sistar.mp3",
      fileLabel: "04-SISTAR-TouchMyBody.mp3",
    },
    {
      id: "newjeans",
      artist: "뉴진스 (NewJeans)",
      title: "Bubble Gum",
      cover: "assets/music/covers/newjeans.png",
      src: "assets/music/tracks/newjeans.mp3",
      fileLabel: "05-NewJeans-BubbleGum.mp3",
    },
    {
      id: "ssak3",
      artist: "싹쓰리 (SSAK3)",
      title: "다시 여기 바닷가",
      cover: "assets/music/covers/ssak3.png",
      src: "assets/music/tracks/ssak3.mp3",
      fileLabel: "06-SSAK3-다시여기바닷가.mp3",
    },
    {
      id: "cool_aesang",
      artist: "쿨 (COOL)",
      title: "애상",
      cover: "assets/music/covers/cool_aesang.png",
      src: "assets/music/tracks/cool_aesang.mp3",
      fileLabel: "07-COOL-애상.mp3",
    },
    {
      id: "un_pado",
      artist: "유엔 (UN)",
      title: "파도",
      cover: "assets/music/covers/un_pado.png",
      src: "assets/music/tracks/un_pado.mp3",
      fileLabel: "08-UN-파도.mp3",
    },
    {
      id: "fx_hotsummer",
      artist: "f(x)",
      title: "Hot Summer",
      cover: "assets/music/covers/fx_hotsummer.png",
      src: "assets/music/tracks/fx_hotsummer.mp3",
      fileLabel: "09-fx-HotSummer.mp3",
    },
    {
      id: "park_ocean_prince",
      artist: "박명수",
      title: "바다의 왕자",
      cover: "assets/music/covers/park_ocean_prince.png",
      src: "assets/music/tracks/park_ocean_prince.mp3",
      fileLabel: "10-박명수-바다의왕자.mp3",
    },
    {
      id: "turtle_airplane",
      artist: "거북이",
      title: "비행기",
      cover: "assets/music/covers/turtle_airplane.png",
      src: "assets/music/tracks/turtle_airplane.mp3",
      fileLabel: "11-거북이-비행기.mp3",
    },
    {
      id: "tb_antifreeze",
      artist: "검정치마",
      title: "Antifreeze",
      cover: "assets/music/covers/tb_antifreeze.png",
      src: "assets/music/tracks/tb_antifreeze.mp3",
      fileLabel: "12-검정치마-Antifreeze.mp3",
    },
    {
      id: "peppertons_park",
      artist: "페퍼톤스",
      title: "공원여행",
      cover: "assets/music/covers/peppertons_park.png",
      src: "assets/music/tracks/peppertons_park.mp3",
      fileLabel: "13-페퍼톤스-공원여행.mp3",
    },
    {
      id: "myungcard_ramen",
      artist: "명카드라이브",
      title: "냉면",
      cover: "assets/music/covers/myungcard_ramen.png",
      src: "assets/music/tracks/myungcard_ramen.mp3",
      fileLabel: "14-명카드라이브-냉면.mp3",
    },
    {
      id: "up_puyo",
      artist: "유피 (UP)",
      title: "뿌요뿌요",
      cover: "assets/music/covers/up_puyo.png",
      src: "assets/music/tracks/up_puyo.mp3",
      fileLabel: "15-UP-뿌요뿌요.mp3",
    },
    {
      id: "lee_gipeunbam",
      artist: "이문세",
      title: "깊은 밤을 날아서",
      cover: "assets/music/covers/lee_gipeunbam.png",
      src: "assets/music/tracks/lee_gipeunbam.mp3",
      fileLabel: "16-이문세-깊은밤을날아서.mp3",
    },
  ];
})(typeof window !== "undefined" ? window : this);
