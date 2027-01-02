export type Locale = "id" | "en";

export interface I18nDictionary {
  nav: {
    courses: string;
    practice: string;
    roadmap: string;
    sandbox: string;
    docs: string;
    searchPlaceholder: string;
    streakDays: string;
    solvedRatio: string;
    startRoadmap: string;
    openSandbox: string;
    toggleTheme: string;
    toggleLocale: string;
    openSettings: string;
    menu: string;
  };
  mobileNav: {
    home: string;
    roadmap: string;
    practice: string;
    courses: string;
    sandbox: string;
    docs: string;
  };
  common: {
    easy: string;
    medium: string;
    hard: string;
    solved: string;
    unsolved: string;
    starred: string;
    all: string;
    close: string;
    cancel: string;
    confirm: string;
    copy: string;
    copied: string;
    download: string;
    reset: string;
    search: string;
    loading: string;
    back: string;
    next: string;
    previous: string;
    open: string;
    save: string;
    delete: string;
    localOnlyBadge: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    stats: {
      weeksTitle: string;
      weeksSubtitle: string;
      problemsTitle: string;
      problemsSubtitle: string;
      traceTitle: string;
      traceSubtitle: string;
      goTitle: string;
      goSubtitle: string;
    };
    previewHeader: string;
    previewTopicsCount: string;
    previewSolvedSuffix: string;
    previewContinuePrefix: string;
    cards: {
      coursesBadge: string;
      coursesTitle: string;
      coursesDesc: string;
      coursesCta: string;
      practiceBadgeSuffix: string;
      practiceTitle: string;
      practiceDesc: string;
      practiceCta: string;
      sandboxBadge: string;
      sandboxTitle: string;
      sandboxDesc: string;
      sandboxCta: string;
    };
  };
  roadmap: {
    title: string;
    subtitleBadge: string;
    viewAlgorithms: string;
    viewWeeks: string;
    legendCompleted: string;
    legendInProgress: string;
    legendUpcoming: string;
    controls: {
      zoomIn: string;
      zoomOut: string;
      fitView: string;
      centerView: string;
      resetView: string;
    };
    sidebar: {
      progressLabel: string;
      solvedSuffix: string;
      nextRecommended: string;
      practiceCountSuffix: string;
      openTopicDrawer: string;
      localProgressTitle: string;
      localProgressDesc: string;
      resetProgress: string;
      exportJson: string;
      importJson: string;
    };
    drawer: {
      prerequisites: string;
      noPrerequisites: string;
      syntaxSnippet: string;
      openLesson: string;
      problemsHeading: string;
      markSolved: string;
      unmarkSolved: string;
      solveCta: string;
      emptyTopic: string;
    };
  };
  practice: {
    title: string;
    subtitle: string;
    tracks: {
      inti15Label: string;
      inti15Desc: string;
      essential50Label: string;
      essential50Desc: string;
      all143Label: string;
      all143Desc: string;
      examPrepLabel: string;
      examPrepDesc: string;
    };
    filters: {
      searchPlaceholder: string;
      allDifficulties: string;
      allStatuses: string;
      allTopics: string;
      starredOnly: string;
      randomProblem: string;
      expandAll: string;
      collapseAll: string;
      clearFilters: string;
    };
    table: {
      status: string;
      star: string;
      problem: string;
      difficulty: string;
      topic: string;
      week: string;
      action: string;
    };
    solvedSummary: string;
    emptyStateTitle: string;
    emptyStateDesc: string;
  };
  courses: {
    catalogTitle: string;
    catalogSubtitle: string;
    levels: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
    lessonsCountSuffix: string;
    completedBadge: string;
    startTrack: string;
    continueTrack: string;
    reviewTrack: string;
    lesson: {
      syllabus: string;
      markComplete: string;
      markedComplete: string;
      runExample: string;
      openInSandbox: string;
      kamusNoteTitle: string;
      goNoteTitle: string;
      visualComparisonTitle: string;
      conceptQuizTitle: string;
      checkAnswer: string;
      correctFeedback: string;
      wrongFeedback: string;
      retryQuiz: string;
      nextLesson: string;
      prevLesson: string;
      durationMinSuffix: string;
    };
  };
  judge: {
    tabs: {
      description: string;
      hints: string;
      editorial: string;
      submissions: string;
      testCases: string;
      result: string;
      trace: string;
      goCode: string;
    };
    actions: {
      runSample: string;
      runCustom: string;
      submit: string;
      running: string;
      resetStarter: string;
      copyCode: string;
      downloadPseudo: string;
      openInSandbox: string;
      prevProblem: string;
      nextProblem: string;
    };
    verdicts: {
      ACCEPTED: string;
      WRONG_ANSWER: string;
      COMPILE_ERROR: string;
      RUNTIME_ERROR: string;
      TIME_LIMIT_EXCEEDED: string;
    };
    verdictHints: {
      ACCEPTED: string;
      WRONG_ANSWER: string;
      COMPILE_ERROR: string;
      RUNTIME_ERROR: string;
      TIME_LIMIT_EXCEEDED: string;
    };
    badges: {
      kamusValid: string;
      kamusInvalid: string;
      zeroUninitialized: string;
      uninitializedWarning: string;
      passedCases: string;
      runtime: string;
      tolerance: string;
    };
    sections: {
      inputSpec: string;
      outputSpec: string;
      constraints: string;
      sampleCases: string;
      complexity: string;
      timeComplexity: string;
      spaceComplexity: string;
      input: string;
      expected: string;
      actual: string;
      mismatch: string;
      customInput: string;
      caseLabel: string;
    };
    spoiler: {
      title: string;
      warning: string;
      revealButton: string;
      hideButton: string;
      copyToEditor: string;
      hintsIntro: string;
      revealHint: string;
      hideHint: string;
    };
    submissions: {
      empty: string;
      restoreCode: string;
      historyLimitNote: string;
    };
  };
  sandbox: {
    explorerTitle: string;
    searchExamples: string;
    tags: {
      all: string;
      basics: string;
      ifBranch: string;
      loop: string;
      struct: string;
      kamus: string;
    };
    tabs: {
      newTab: string;
      untitled: string;
      closeTab: string;
    };
    toolbar: {
      run: string;
      stop: string;
      clear: string;
      download: string;
      loadExample: string;
      diagnosticsOk: string;
      diagnosticsErrors: string;
    };
    panels: {
      terminal: string;
      trace: string;
      kamus: string;
      goOutput: string;
      tests: string;
      ast: string;
    };
    terminal: {
      waitingInput: string;
      inputPlaceholder: string;
      sendInput: string;
      emptyOutput: string;
      exitedOk: string;
    };
    go: {
      title: string;
      subtitle: string;
      parityBadge: string;
      copyGo: string;
      downloadGo: string;
      errorNotice: string;
      emptyNotice: string;
    };
  };
  trace: {
    title: string;
    controls: {
      play: string;
      pause: string;
      firstStep: string;
      prevStep: string;
      nextStep: string;
      lastStep: string;
      speed: string;
      reset: string;
    };
    badges: {
      step: string;
      of: string;
      line: string;
      loopIter: string;
      kamusVars: string;
      uninitialized: string;
      changed: string;
      truncated: string;
    };
    columns: {
      step: string;
      line: string;
      action: string;
      output: string;
    };
    actions: {
      exportCsv: string;
      copyCsv: string;
    };
    emptyTitle: string;
    emptyDesc: string;
  };
  docs: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    tabs: {
      cheatsheet: string;
      spec: string;
      operators: string;
      goParity: string;
      flashQuiz: string;
    };
    sections: {
      structure: string;
      dataTypes: string;
      precedence: string;
      controlFlow: string;
      ioRules: string;
      structCopy: string;
      commonMistakes: string;
    };
    flashQuiz: {
      title: string;
      subtitle: string;
      start: string;
      questionProgress: string;
      scoreLabel: string;
      bestScoreLabel: string;
      nextQuestion: string;
      finishQuiz: string;
      retakeQuiz: string;
      explanationLabel: string;
    };
  };
  mathSyntax: {
    title: string;
    algorithmTrack: string;
    trackSwitchLabel: string;
    subtitle: string;
    openGuide: string;
    minutes: string;
    exercise: {
      progressLabel: string;
      exerciseLabel: string;
      kinds: {
        type: string;
        fix: string;
        solve: string;
      };
      star: string;
      brokenLabel: string;
      editBroken: string;
      targetLabel: string;
      questionLabel: string;
      answerLabel: string;
      placeholder: string;
      previewLabel: string;
      previewEmpty: string;
      previewPending: string;
      variablesLabel: string;
      noVariables: string;
      check: string;
      hint: string;
      showAnswer: string;
      modelAnswer: string;
      showAnswerNote: string;
      nextSet: string;
      backToSets: string;
    };
    timer: {
      label: string;
      remaining: string;
      offer: string;
      optional: string;
      start: string;
      stop: string;
      restart: string;
      timeUp: string;
      stopped: string;
      allSolved: string;
      correct: string;
      seeSummary: string;
      summaryTitle: string;
      timeUsed: string;
      keepGoing: string;
      itemSolved: string;
      itemOpen: string;
    };
    docs: {
      tab: string;
      title: string;
      subtitle: string;
      practiceCta: string;
      contents: string;
      avoid: string;
      officialIntro: string;
      officialLink: string;
      newTab: string;
    };
  };
  commandPalette: {
    placeholder: string;
    empty: string;
    groups: {
      pages: string;
      problems: string;
      courses: string;
      examples: string;
      actions: string;
    };
    actions: {
      toggleTheme: string;
      toggleLocale: string;
      openSettings: string;
      randomProblem: string;
      openSandbox: string;
    };
    footer: {
      navigate: string;
      select: string;
      close: string;
    };
  };
  settings: {
    title: string;
    subtitle: string;
    sections: {
      appearance: string;
      language: string;
      editor: string;
      storage: string;
    };
    theme: {
      label: string;
      light: string;
      dark: string;
      system: string;
    };
    language: {
      label: string;
      indonesian: string;
      english: string;
      contentLanguageNote: string;
    };
    editor: {
      fontSize: string;
      tabSize: string;
      insertSpaces: string;
      intellisense: string;
      autoCloseBlocks: string;
      autoCloseBrackets: string;
      indentRainbow: string;
      rainbowStyle: string;
      keySound: string;
      resetEditor: string;
    };
    storage: {
      usageLabel: string;
      localNotice: string;
      exportButton: string;
      importButton: string;
      importSuccess: string;
      importInvalid: string;
      resetButton: string;
      resetConfirmTitle: string;
      resetConfirmDesc: string;
      resetConfirmAction: string;
    };
  };
}

export const I18N_DICT: Record<Locale, I18nDictionary> = {
  id: {
    nav: {
      courses: "Kursus",
      practice: "Latihan",
      roadmap: "Peta Belajar",
      sandbox: "Sandbox IDE",
      docs: "Referensi",
      searchPlaceholder: "Cari soal...",
      streakDays: "Hari",
      solvedRatio: "Selesai",
      startRoadmap: "Mulai Peta",
      openSandbox: "Buka Sandbox",
      toggleTheme: "Ganti tema",
      toggleLocale: "Ganti bahasa",
      openSettings: "Pengaturan cepat",
      menu: "Menu",
    },
    mobileNav: {
      home: "Beranda",
      roadmap: "Peta",
      practice: "Latihan",
      courses: "Kursus",
      sandbox: "Sandbox",
      docs: "Referensi",
    },
    common: {
      easy: "Mudah",
      medium: "Sedang",
      hard: "Sulit",
      solved: "Selesai",
      unsolved: "Belum",
      starred: "Ditandai",
      all: "Semua",
      close: "Tutup",
      cancel: "Batal",
      confirm: "Konfirmasi",
      copy: "Salin",
      copied: "Tersalin",
      download: "Unduh",
      reset: "Reset",
      search: "Cari",
      loading: "Memuat...",
      back: "Kembali",
      next: "Berikutnya",
      previous: "Sebelumnya",
      open: "Buka",
      save: "Simpan",
      delete: "Hapus",
      localOnlyBadge: "Tersimpan lokal di browser",
    },
    hero: {
      headline: "Cara Lebih Terstruktur Menguasai Algoritma & Pseudocode",
      subheadline:
        "Pelajari pola algoritma secara bertahap mulai dari deklarasi program & kamus, operator div/mod, percabangan if-else, perulangan for/while/repeat, hingga struct <...> lengkap dengan Tabel Trace visual dan transpilasi Go.",
      primaryCta: "Buka Peta Roadmap",
      secondaryCta: "Latihan 143 Soal",
      stats: {
        weeksTitle: "15 Minggu Belajar",
        weeksSubtitle: "Silabus lengkap",
        problemsTitle: "143 Soal & 399 Uji",
        problemsSubtitle: "Judge token & toleransi",
        traceTitle: "Tabel Trace Visual",
        traceSubtitle: "Lacak variabel tiap baris",
        goTitle: "1-Klik Transpilasi Go",
        goSubtitle: "Paritas int64 & float64",
      },
      previewHeader: "Peta Belajar Interaktif",
      previewTopicsCount: "11 Topik",
      previewSolvedSuffix: "Selesai",
      previewContinuePrefix: "Lanjut:",
      cards: {
        coursesBadge: "4 JALUR KURIKULUM",
        coursesTitle: "Kursus & Modul Mingguan",
        coursesDesc:
          "Materi terstruktur Minggu 1-15 dari dasar blok program/kamus, aturan operator div/mod vs /, hingga desain record struct <...> disertai kuis konsep interaktif.",
        coursesCta: "Jelajahi Katalog Kursus",
        practiceBadgeSuffix: "SELESAI",
        practiceTitle: "Daftar Latihan 143 Soal Accordion",
        practiceDesc:
          "Kumpulan soal bergaya NeetCode yang dikelompokkan per pola topik PseudoComp lengkap dengan filter Mudah/Sedang/Sulit, bookmark bintang, dan mode acak soal.",
        practiceCta: "Buka Daftar Latihan",
        sandboxBadge: "PYTHON + TS + GO",
        sandboxTitle: "Dual-Engine Judge, Tabel Trace & Go Parity",
        sandboxDesc:
          "Jalankan pseudocode secara instan dengan paritas compiler Python & TypeScript, inspeksi nilai variabel per langkah di Tabel Trace, lalu ekspor ke kode Go package main.",
        sandboxCta: "Buka Sandbox IDE",
      },
    },
    roadmap: {
      title: "Peta Belajar Algoritma",
      subtitleBadge: "11 Topik · 6 Tingkat",
      viewAlgorithms: "Algoritma",
      viewWeeks: "Materi",
      legendCompleted: "Selesai",
      legendInProgress: "Sedang Dipelajari",
      legendUpcoming: "Belum Dimulai",
      controls: {
        zoomIn: "Perbesar",
        zoomOut: "Perkecil",
        fitView: "Sesuaikan layar",
        centerView: "Pusatkan peta",
        resetView: "Reset tampilan",
      },
      sidebar: {
        progressLabel: "Progres",
        solvedSuffix: "Selesai",
        nextRecommended: "TOPIK REKOMENDASI BERIKUTNYA",
        practiceCountSuffix: "soal latihan",
        openTopicDrawer: "Buka Panel Topik",
        localProgressTitle: "Progres Lokal (localStorage)",
        localProgressDesc: "Tersimpan otomatis di browser ini",
        resetProgress: "Reset Progres",
        exportJson: "Ekspor JSON",
        importJson: "Impor JSON",
      },
      drawer: {
        prerequisites: "Prasyarat",
        noPrerequisites: "Topik dasar (tanpa prasyarat)",
        syntaxSnippet: "Pola Sintaks Utama",
        openLesson: "Buka Materi Kursus",
        problemsHeading: "Daftar Soal Topik Ini",
        markSolved: "Tandai selesai",
        unmarkSolved: "Batalkan selesai",
        solveCta: "Kerjakan",
        emptyTopic: "Belum ada soal pada topik ini.",
      },
    },
    practice: {
      title: "Bank Soal Latihan PseudoComp",
      subtitle:
        "Latih penguasaan pseudocode terstruktur berdasarkan jalur belajar, topik, dan tingkat kesulitan.",
      tracks: {
        inti15Label: "Inti 15",
        inti15Desc: "15 soal pondasi wajib dikuasai pertama kali",
        essential50Label: "Esensial 50",
        essential50Desc: "50 pola algoritma inti mencakup seluruh topik",
        all143Label: "PseudoComp43",
        all143Desc: "Seluruh 143 soal di bank soal",
        examPrepLabel: "Latihan Ujian",
        examPrepDesc: "Soal pilihan bergaya ujian untuk mengulang materi",
      },
      filters: {
        searchPlaceholder: "Cari kode atau judul soal (mis. NUM-01, faktorial)...",
        allDifficulties: "Semua Tingkat",
        allStatuses: "Semua Status",
        allTopics: "Semua Topik",
        starredOnly: "Hanya Ditandai",
        randomProblem: "Soal Acak",
        expandAll: "Buka Semua",
        collapseAll: "Tutup Semua",
        clearFilters: "Hapus Filter",
      },
      table: {
        status: "Status",
        star: "Bintang",
        problem: "Soal",
        difficulty: "Tingkat",
        topic: "Topik",
        week: "Minggu",
        action: "Aksi",
      },
      solvedSummary: "soal diselesaikan",
      emptyStateTitle: "Tidak ada soal yang cocok",
      emptyStateDesc: "Coba ubah kata kunci pencarian atau reset filter yang aktif.",
    },
    courses: {
      catalogTitle: "Kursus & Modul PseudoComp",
      catalogSubtitle:
        "Pelajari teori pseudocode langkah demi langkah lengkap dengan perbandingan visual, contoh runnable, dan kuis konsep.",
      levels: {
        beginner: "Pemula",
        intermediate: "Menengah",
        advanced: "Lanjutan",
      },
      lessonsCountSuffix: "pelajaran",
      completedBadge: "Selesai",
      startTrack: "Mulai Kursus",
      continueTrack: "Lanjutkan",
      reviewTrack: "Ulas Kembali",
      lesson: {
        syllabus: "Daftar Pelajaran",
        markComplete: "Tandai Pelajaran Selesai",
        markedComplete: "Pelajaran Selesai",
        runExample: "Jalankan Contoh",
        openInSandbox: "Buka di Sandbox IDE",
        kamusNoteTitle: "Aturan Kamus & Tipe",
        goNoteTitle: "Catatan Paritas Go",
        visualComparisonTitle: "Perbandingan Visual",
        conceptQuizTitle: "Kuis Cek Pemahaman",
        checkAnswer: "Periksa Jawaban",
        correctFeedback: "Benar! Pemahamanmu sudah tepat.",
        wrongFeedback: "Belum tepat. Periksa penjelasan di bawah lalu coba lagi.",
        retryQuiz: "Coba Lagi",
        nextLesson: "Pelajaran Berikutnya",
        prevLesson: "Pelajaran Sebelumnya",
        durationMinSuffix: "menit",
      },
    },
    judge: {
      tabs: {
        description: "Deskripsi",
        hints: "Petunjuk",
        editorial: "Pembahasan",
        submissions: "Riwayat",
        testCases: "Kasus Uji",
        result: "Hasil Judge",
        trace: "Tabel Trace",
        goCode: "Kode Go",
      },
      actions: {
        runSample: "Jalankan Contoh",
        runCustom: "Uji Masukan Kustom",
        submit: "Kirim & Nilai",
        running: "Menjalankan...",
        resetStarter: "Reset Template",
        copyCode: "Salin Kode",
        downloadPseudo: "Unduh .pseudo",
        openInSandbox: "Buka di Sandbox",
        prevProblem: "Soal Sebelumnya",
        nextProblem: "Soal Berikutnya",
      },
      verdicts: {
        ACCEPTED: "Diterima (Accepted)",
        WRONG_ANSWER: "Jawaban Salah (Wrong Answer)",
        COMPILE_ERROR: "Kesalahan Kompilasi (Compile Error)",
        RUNTIME_ERROR: "Kesalahan Runtime (Runtime Error)",
        TIME_LIMIT_EXCEEDED: "Batas Waktu Terlampaui (TLE)",
      },
      verdictHints: {
        ACCEPTED: "Seluruh kasus uji lolos dengan Kamus valid dan tanpa variabel belum diinisialisasi.",
        WRONG_ANSWER: "Program selesai dijalankan, tetapi keluaran belum sesuai ekspektasi pada salah satu kasus uji.",
        COMPILE_ERROR: "Periksa kesalahan sintaks, deklarasi Kamus, atau ketidakcocokan tipe data.",
        RUNTIME_ERROR: "Terjadi kesalahan saat eksekusi (mis. variabel belum diisi, pembagian nol, atau masukan habis).",
        TIME_LIMIT_EXCEEDED: "Program melebihi batas waktu atau langkah eksekusi (periksa kondisi berhenti perulangan).",
      },
      badges: {
        kamusValid: "Kamus Valid",
        kamusInvalid: "Kamus Bermasalah",
        zeroUninitialized: "0 Variabel Belum Diisi",
        uninitializedWarning: "Ada Variabel Belum Diisi",
        passedCases: "Kasus Lolos",
        runtime: "Waktu",
        tolerance: "Toleransi",
      },
      sections: {
        inputSpec: "Spesifikasi Masukan",
        outputSpec: "Spesifikasi Keluaran",
        constraints: "Batasan & Aturan",
        sampleCases: "Contoh Kasus Uji",
        complexity: "Target Kompleksitas",
        timeComplexity: "Kompleksitas Waktu",
        spaceComplexity: "Kompleksitas Ruang",
        input: "Masukan (stdin)",
        expected: "Ekspektasi (stdout)",
        actual: "Keluaran Program",
        mismatch: "Detail Perbedaan",
        customInput: "Masukan Kustom",
        caseLabel: "Kasus",
      },
      spoiler: {
        title: "Solusi Referensi Tersembunyi",
        warning:
          "Sebaiknya coba susun deklarasi Kamus dan algoritma sendiri terlebih dahulu sebelum membuka solusi referensi.",
        revealButton: "Tampilkan Solusi Referensi",
        hideButton: "Sembunyikan Solusi",
        copyToEditor: "Muat ke Editor",
        hintsIntro: "Buka petunjuk bertahap satu per satu agar tetap melatih pola pikir algoritmik.",
        revealHint: "Buka Petunjuk",
        hideHint: "Tutup Petunjuk",
      },
      submissions: {
        empty: "Belum ada pengiriman untuk soal ini. Tekan Kirim & Nilai untuk menguji solusi.",
        restoreCode: "Muat Kode Ini",
        historyLimitNote: "Menyimpan hingga 10 riwayat pengiriman terakhir per soal di browser ini.",
      },
    },
    sandbox: {
      explorerTitle: "Contoh Program",
      searchExamples: "Cari contoh .pseudo...",
      tags: {
        all: "Semua",
        basics: "Dasar",
        ifBranch: "If",
        loop: "Loop",
        struct: "Struct",
        kamus: "Kamus",
      },
      tabs: {
        newTab: "Tab Baru",
        untitled: "tanpa_judul.pseudo",
        closeTab: "Tutup tab",
      },
      toolbar: {
        run: "Jalankan",
        stop: "Hentikan",
        clear: "Bersihkan",
        download: "Unduh",
        loadExample: "Muat Contoh",
        diagnosticsOk: "Kamus & Sintaks Valid",
        diagnosticsErrors: "masalah ditemukan",
      },
      panels: {
        terminal: "Terminal",
        trace: "Tabel Trace",
        kamus: "Kamus",
        goOutput: "Transpilasi Go",
        tests: "Kasus Uji",
        ast: "AST",
      },
      terminal: {
        waitingInput: "Program menunggu masukan (input)...",
        inputPlaceholder: "Ketik nilai input lalu tekan Enter...",
        sendInput: "Kirim",
        emptyOutput: "Jalankan program untuk melihat keluaran terminal di sini.",
        exitedOk: "Program selesai dengan kode keluar 0.",
      },
      go: {
        title: "Kode Go (package main)",
        subtitle: "Hasil transpilasi otomatis dengan paritas tipe int64, float64, dan struct.",
        parityBadge: "Paritas Go 1:1",
        copyGo: "Salin Kode Go",
        downloadGo: "Unduh main.go",
        errorNotice: "Perbaiki kesalahan sintaks/Kamus terlebih dahulu agar kode Go dapat dibangkitkan.",
        emptyNotice: "Tulis program pseudocode yang valid untuk melihat hasil transpilasi Go.",
      },
    },
    trace: {
      title: "Tabel Trace Eksekusi",
      controls: {
        play: "Putar",
        pause: "Jeda",
        firstStep: "Langkah Pertama",
        prevStep: "Langkah Sebelumnya",
        nextStep: "Langkah Berikutnya",
        lastStep: "Langkah Terakhir",
        speed: "Kecepatan",
        reset: "Ulang",
      },
      badges: {
        step: "Langkah",
        of: "dari",
        line: "Baris",
        loopIter: "Iterasi",
        kamusVars: "Variabel Kamus",
        uninitialized: "(belum diisi)",
        changed: "Berubah",
        truncated: "Trace dipotong pada batas maksimum langkah untuk menjaga performa browser.",
      },
      columns: {
        step: "#",
        line: "Baris",
        action: "Keterangan",
        output: "Output",
      },
      actions: {
        exportCsv: "Ekspor CSV",
        copyCsv: "Salin CSV",
      },
      emptyTitle: "Belum ada data trace",
      emptyDesc: "Jalankan program atau kasus uji untuk memeriksa perubahan setiap variabel baris demi baris.",
    },
    docs: {
      title: "Referensi & Cheatsheet PseudoComp",
      subtitle:
        "Panduan cepat sintaks, prioritas operator, aturan Kamus, paritas Go, dan kuis kilat.",
      searchPlaceholder: "Cari kata kunci, operator, atau aturan...",
      tabs: {
        cheatsheet: "Cheatsheet",
        spec: "Spesifikasi",
        operators: "Operator",
        goParity: "Paritas Go",
        flashQuiz: "Kuis Kilat",
      },
      sections: {
        structure: "Struktur Program & Kamus",
        dataTypes: "Tipe Data & Konstanta",
        precedence: "Prioritas Operator (9 Tingkat)",
        controlFlow: "Percabangan & Perulangan",
        ioRules: "Aturan Input & Output",
        structCopy: "Type Alias & Struct Deep-Copy",
        commonMistakes: "Kesalahan Umum Pemula",
      },
      flashQuiz: {
        title: "Kuis Kilat Konsep PseudoComp",
        subtitle: "Uji ketelitianmu membaca sintaks Kamus, operator div/mod, dan perilaku runtime.",
        start: "Mulai Kuis Kilat",
        questionProgress: "Pertanyaan",
        scoreLabel: "Skor",
        bestScoreLabel: "Skor Terakhir",
        nextQuestion: "Pertanyaan Berikutnya",
        finishQuiz: "Lihat Skor Akhir",
        retakeQuiz: "Ulangi Kuis",
        explanationLabel: "Penjelasan",
      },
    },
    mathSyntax: {
      title: "Sintaks Matematika",
      algorithmTrack: "Algoritma",
      trackSwitchLabel: "Pilih jalur latihan",
      subtitle:
        "Latihan mengetik jawaban matematika dalam sintaks STACK, dari perkalian sampai integral.",
      openGuide: "Panduan sintaks",
      minutes: "menit",
      exercise: {
        progressLabel: "Daftar soal dalam set ini",
        exerciseLabel: "Soal",
        kinds: {
          type: "Ketik rumus",
          fix: "Perbaiki jawaban",
          solve: "Hitung",
        },
        star: "Tandai bintang",
        brokenLabel: "Jawaban yang perlu diperbaiki",
        editBroken: "Salin ke kolom jawaban",
        targetLabel: "Rumus yang dimaksud",
        questionLabel: "Soal",
        answerLabel: "Jawabanmu",
        placeholder: "Ketik dalam sintaks STACK",
        previewLabel: "Jawabanmu terbaca sebagai",
        previewEmpty: "Pratinjau muncul saat kamu mulai mengetik.",
        previewPending: "Belum lengkap, lanjutkan mengetik.",
        variablesLabel: "Variabel yang ditemukan:",
        noVariables: "tidak ada",
        check: "Periksa",
        hint: "Petunjuk",
        showAnswer: "Tampilkan jawaban",
        modelAnswer: "Contoh jawaban",
        showAnswerNote:
          "Soal ini belum dihitung selesai. Ketik jawabannya sendiri untuk menyelesaikannya.",
        nextSet: "Set berikutnya",
        backToSets: "Kembali ke daftar set",
      },
      timer: {
        label: "Pengatur waktu",
        remaining: "Sisa waktu",
        offer: "Mau berlatih dengan waktu",
        optional: "Ini opsional.",
        start: "Mulai waktu",
        stop: "Selesai",
        restart: "Ulangi waktu",
        timeUp: "Waktu habis.",
        stopped: "Waktu dihentikan.",
        allSolved: "Semua soal selesai!",
        correct: "benar",
        seeSummary: "Lihat ringkasan",
        summaryTitle: "Ringkasan latihan berwaktu",
        timeUsed: "waktu terpakai",
        keepGoing: "Kamu tetap bisa melanjutkan soal yang tersisa.",
        itemSolved: "Benar",
        itemOpen: "Belum",
      },
      docs: {
        tab: "Sintaks Matematika",
        title: "Panduan Sintaks Matematika",
        subtitle:
          "Cara mengetik jawaban matematika dalam sintaks STACK, lengkap dengan hasil bacaannya.",
        practiceCta: "Mulai latihan",
        contents: "Daftar isi",
        avoid: "Hindari",
        officialIntro: "Ingin membaca lebih lanjut?",
        officialLink: "Panduan resmi STACK",
        newTab: "dibuka di tab baru",
      },
    },
    commandPalette: {
      placeholder: "Ketik perintah, judul soal, topik, atau contoh...",
      empty: "Tidak ada hasil yang cocok.",
      groups: {
        pages: "Halaman",
        problems: "Soal Latihan",
        courses: "Kursus",
        examples: "Contoh Sandbox",
        actions: "Aksi Cepat",
      },
      actions: {
        toggleTheme: "Ganti Tema Terang / Gelap",
        toggleLocale: "Ganti Bahasa (ID / EN)",
        openSettings: "Buka Pengaturan Cepat",
        randomProblem: "Buka Soal Latihan Acak",
        openSandbox: "Buka Sandbox IDE",
      },
      footer: {
        navigate: "Navigasi",
        select: "Pilih",
        close: "Tutup",
      },
    },
    settings: {
      title: "Pengaturan Cepat",
      subtitle: "Sesuaikan tampilan antarmuka, editor pseudocode, dan data progres lokal Anda.",
      sections: {
        appearance: "Tampilan",
        language: "Bahasa Antarmuka",
        editor: "Editor Kode",
        storage: "Data & Progres Lokal",
      },
      theme: {
        label: "Mode Tema",
        light: "Terang",
        dark: "Gelap",
        system: "Sistem",
      },
      language: {
        label: "Bahasa UI",
        indonesian: "Indonesia (ID)",
        english: "English (EN)",
        contentLanguageNote:
          "Semua teks antarmuka, soal, kursus, dan referensi mengikuti bahasa pilihan. Kata kunci pseudocode (program, kamus, algoritma) tetap mengikuti standar PseudoComp.",
      },
      editor: {
        fontSize: "Ukuran Huruf Kode",
        tabSize: "Lebar Tab (spasi)",
        insertSpaces: "Gunakan Spasi untuk Tab",
        intellisense: "Aktifkan IntelliSense",
        autoCloseBlocks: "Tutup Blok Otomatis (endif/endfor)",
        autoCloseBrackets: "Tutup Kurung & Kutip Otomatis",
        indentRainbow: "Warna Indentasi (Indent Rainbow)",
        rainbowStyle: "Gaya Warna Indentasi",
        keySound: "Suara Ketikan Mekanikal",
        resetEditor: "Reset Pengaturan Editor",
      },
      storage: {
        usageLabel: "Penyimpanan Terpakai",
        localNotice: "Semua progres, draf kode, dan riwayat pengiriman disimpan 100% lokal di browser ini.",
        exportButton: "Ekspor Progres (JSON)",
        importButton: "Impor Progres (JSON)",
        importSuccess: "Data progres berhasil diimpor.",
        importInvalid: "Gagal mengimpor: format berkas JSON tidak valid.",
        resetButton: "Hapus Semua Progres",
        resetConfirmTitle: "Hapus seluruh progres lokal?",
        resetConfirmDesc:
          "Tindakan ini menghapus daftar soal selesai, bookmark, draf, riwayat pengiriman, dan streak harian dari browser ini.",
        resetConfirmAction: "Ya, Hapus Progres",
      },
    },
  },
  en: {
    nav: {
      courses: "Courses",
      practice: "Practice",
      roadmap: "Roadmap",
      sandbox: "Sandbox IDE",
      docs: "Docs",
      searchPlaceholder: "Search...",
      streakDays: "Days",
      solvedRatio: "Solved",
      startRoadmap: "Start Roadmap",
      openSandbox: "Open Sandbox",
      toggleTheme: "Toggle theme",
      toggleLocale: "Switch language",
      openSettings: "Quick settings",
      menu: "Menu",
    },
    mobileNav: {
      home: "Home",
      roadmap: "Roadmap",
      practice: "Practice",
      courses: "Courses",
      sandbox: "Sandbox",
      docs: "Docs",
    },
    common: {
      easy: "Easy",
      medium: "Medium",
      hard: "Hard",
      solved: "Solved",
      unsolved: "Unsolved",
      starred: "Starred",
      all: "All",
      close: "Close",
      cancel: "Cancel",
      confirm: "Confirm",
      copy: "Copy",
      copied: "Copied",
      download: "Download",
      reset: "Reset",
      search: "Search",
      loading: "Loading...",
      back: "Back",
      next: "Next",
      previous: "Previous",
      open: "Open",
      save: "Save",
      delete: "Delete",
      localOnlyBadge: "Saved locally in browser",
    },
    hero: {
      headline: "A Better Way to Master Algorithms & Pseudocode",
      subheadline:
        "Learn algorithmic patterns step by step—from program & kamus declarations, div/mod operators, if-else branching, and for/while/repeat loops to custom struct <...> records—complete with a visual Trace Table and Go transpilation.",
      primaryCta: "Open Roadmap",
      secondaryCta: "Practice 143 Problems",
      stats: {
        weeksTitle: "15 Learning Weeks",
        weeksSubtitle: "Complete syllabus",
        problemsTitle: "143 Problems & 399 Cases",
        problemsSubtitle: "Token & tolerance judge",
        traceTitle: "Visual Trace Table",
        traceSubtitle: "Track every variable line by line",
        goTitle: "1-Click Go Transpiler",
        goSubtitle: "int64 & float64 parity",
      },
      previewHeader: "Interactive Roadmap",
      previewTopicsCount: "11 Topics",
      previewSolvedSuffix: "Solved",
      previewContinuePrefix: "Continue:",
      cards: {
        coursesBadge: "4 CURRICULUM TRACKS",
        coursesTitle: "Weekly Courses & Lessons",
        coursesDesc:
          "Structured Weeks 1–15 modules from program/kamus fundamentals and div/mod vs / rules to struct <...> design with interactive concept quizzes.",
        coursesCta: "Browse Course Catalog",
        practiceBadgeSuffix: "SOLVED",
        practiceTitle: "143-Problem Accordion Practice",
        practiceDesc:
          "NeetCode-style problem bank grouped by PseudoComp patterns with Easy/Medium/Hard filters, star bookmarks, and random problem picker.",
        practiceCta: "Open Practice List",
        sandboxBadge: "PYTHON + TS + GO",
        sandboxTitle: "Dual-Engine Judge, Trace Table & Go Parity",
        sandboxDesc:
          "Execute pseudocode instantly with Python & TypeScript compiler parity, inspect step-by-step variable states in the Trace Table, and export to Go package main.",
        sandboxCta: "Open Sandbox IDE",
      },
    },
    roadmap: {
      title: "Algorithm Roadmap",
      subtitleBadge: "11 Topics · 6 Tiers",
      viewAlgorithms: "Algorithm",
      viewWeeks: "Materials",
      legendCompleted: "Completed",
      legendInProgress: "In Progress",
      legendUpcoming: "Upcoming",
      controls: {
        zoomIn: "Zoom in",
        zoomOut: "Zoom out",
        fitView: "Fit to screen",
        centerView: "Center map",
        resetView: "Reset view",
      },
      sidebar: {
        progressLabel: "Progress",
        solvedSuffix: "Solved",
        nextRecommended: "NEXT RECOMMENDED TOPIC",
        practiceCountSuffix: "practice problems",
        openTopicDrawer: "Open Topic Drawer",
        localProgressTitle: "Local Progress (localStorage)",
        localProgressDesc: "Saved automatically in this browser",
        resetProgress: "Reset Progress",
        exportJson: "Export JSON",
        importJson: "Import JSON",
      },
      drawer: {
        prerequisites: "Prerequisites",
        noPrerequisites: "Foundational topic (no prerequisites)",
        syntaxSnippet: "Core Syntax Pattern",
        openLesson: "Open Course Lesson",
        problemsHeading: "Topic Practice Problems",
        markSolved: "Mark solved",
        unmarkSolved: "Unmark solved",
        solveCta: "Solve",
        emptyTopic: "No problems assigned to this topic yet.",
      },
    },
    practice: {
      title: "PseudoComp Practice Problem Bank",
      subtitle:
        "Sharpen structured pseudocode skills by curated study track, curriculum topic, and difficulty level.",
      tracks: {
        inti15Label: "Core 15",
        inti15Desc: "15 foundational problems to master first",
        essential50Label: "Essential 50",
        essential50Desc: "50 high-yield algorithmic patterns across all topics",
        all143Label: "PseudoComp43",
        all143Desc: "All 143 runnable problems from the bank",
        examPrepLabel: "Midterm & Final Prep",
        examPrepDesc: "Exam-style problems for review",
      },
      filters: {
        searchPlaceholder: "Search problem code or title (e.g. NUM-01, factorial)...",
        allDifficulties: "All Difficulties",
        allStatuses: "All Statuses",
        allTopics: "All Topics",
        starredOnly: "Starred Only",
        randomProblem: "Random Problem",
        expandAll: "Expand All",
        collapseAll: "Collapse All",
        clearFilters: "Clear Filters",
      },
      table: {
        status: "Status",
        star: "Star",
        problem: "Problem",
        difficulty: "Difficulty",
        topic: "Topic",
        week: "Week",
        action: "Action",
      },
      solvedSummary: "problems solved",
      emptyStateTitle: "No matching problems",
      emptyStateDesc: "Try adjusting your search query or clearing active filters.",
    },
    courses: {
      catalogTitle: "PseudoComp Courses & Modules",
      catalogSubtitle:
        "Learn pseudocode theory step by step with visual comparisons, runnable examples, and concept quizzes.",
      levels: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
      },
      lessonsCountSuffix: "lessons",
      completedBadge: "Completed",
      startTrack: "Start Course",
      continueTrack: "Continue",
      reviewTrack: "Review",
      lesson: {
        syllabus: "Lesson Syllabus",
        markComplete: "Mark Lesson Complete",
        markedComplete: "Lesson Completed",
        runExample: "Run Example",
        openInSandbox: "Open in Sandbox IDE",
        kamusNoteTitle: "Kamus & Typing Rules",
        goNoteTitle: "Go Parity Note",
        visualComparisonTitle: "Visual Comparison",
        conceptQuizTitle: "Concept Check Quiz",
        checkAnswer: "Check Answer",
        correctFeedback: "Correct! You nailed the concept.",
        wrongFeedback: "Not quite. Review the explanation below and try again.",
        retryQuiz: "Try Again",
        nextLesson: "Next Lesson",
        prevLesson: "Previous Lesson",
        durationMinSuffix: "min",
      },
    },
    judge: {
      tabs: {
        description: "Description",
        hints: "Hints",
        editorial: "Editorial",
        submissions: "Submissions",
        testCases: "Test Cases",
        result: "Judge Result",
        trace: "Trace Table",
        goCode: "Go Code",
      },
      actions: {
        runSample: "Run Sample",
        runCustom: "Run Custom Input",
        submit: "Submit & Judge",
        running: "Running...",
        resetStarter: "Reset Starter",
        copyCode: "Copy Code",
        downloadPseudo: "Download .pseudo",
        openInSandbox: "Open in Sandbox",
        prevProblem: "Previous Problem",
        nextProblem: "Next Problem",
      },
      verdicts: {
        ACCEPTED: "Accepted",
        WRONG_ANSWER: "Wrong Answer",
        COMPILE_ERROR: "Compile Error",
        RUNTIME_ERROR: "Runtime Error",
        TIME_LIMIT_EXCEEDED: "Time Limit Exceeded",
      },
      verdictHints: {
        ACCEPTED: "All test cases passed with a valid Kamus and zero uninitialized variable reads.",
        WRONG_ANSWER: "Your program ran to completion, but its output did not match at least one test case.",
        COMPILE_ERROR: "Fix syntax, Kamus declaration, or static type errors before running.",
        RUNTIME_ERROR: "Execution stopped due to a runtime error (e.g., uninitialized variable, division by zero, or EOF).",
        TIME_LIMIT_EXCEEDED: "Program exceeded the time or step limit (check loop termination conditions).",
      },
      badges: {
        kamusValid: "Kamus Valid",
        kamusInvalid: "Kamus Error",
        zeroUninitialized: "0 Uninitialized Reads",
        uninitializedWarning: "Uninitialized Read Detected",
        passedCases: "Cases Passed",
        runtime: "Runtime",
        tolerance: "Tolerance",
      },
      sections: {
        inputSpec: "Input Specification",
        outputSpec: "Output Specification",
        constraints: "Constraints & Rules",
        sampleCases: "Sample Test Cases",
        complexity: "Target Complexity",
        timeComplexity: "Time Complexity",
        spaceComplexity: "Space Complexity",
        input: "Input (stdin)",
        expected: "Expected (stdout)",
        actual: "Actual Output",
        mismatch: "Mismatch Detail",
        customInput: "Custom Input",
        caseLabel: "Case",
      },
      spoiler: {
        title: "Reference Solution Hidden",
        warning:
          "Try writing your own Kamus declarations and algorithm logic first before revealing the reference solution.",
        revealButton: "Reveal Reference Solution",
        hideButton: "Hide Solution",
        copyToEditor: "Load into Editor",
        hintsIntro: "Unlock progressive hints one tier at a time to build problem-solving intuition.",
        revealHint: "Reveal Hint",
        hideHint: "Hide Hint",
      },
      submissions: {
        empty: "No submissions for this problem yet. Click Submit & Judge to test your solution.",
        restoreCode: "Load This Code",
        historyLimitNote: "Stores up to the 10 most recent submissions per problem locally in this browser.",
      },
    },
    sandbox: {
      explorerTitle: "Example Programs",
      searchExamples: "Search .pseudo examples...",
      tags: {
        all: "All",
        basics: "Basics",
        ifBranch: "If",
        loop: "Loop",
        struct: "Struct",
        kamus: "Kamus",
      },
      tabs: {
        newTab: "New Tab",
        untitled: "untitled.pseudo",
        closeTab: "Close tab",
      },
      toolbar: {
        run: "Run",
        stop: "Stop",
        clear: "Clear",
        download: "Download",
        loadExample: "Load Example",
        diagnosticsOk: "Kamus & Syntax Valid",
        diagnosticsErrors: "issues found",
      },
      panels: {
        terminal: "Terminal",
        trace: "Trace Table",
        kamus: "Kamus",
        goOutput: "Go Output",
        tests: "Test Cases",
        ast: "AST",
      },
      terminal: {
        waitingInput: "Program is waiting for input...",
        inputPlaceholder: "Type input value and press Enter...",
        sendInput: "Send",
        emptyOutput: "Run your program to view terminal output here.",
        exitedOk: "Program exited cleanly with code 0.",
      },
      go: {
        title: "Go Code (package main)",
        subtitle: "Automatically transpiled with int64, float64, and struct deep-copy parity.",
        parityBadge: "1:1 Go Parity",
        copyGo: "Copy Go Code",
        downloadGo: "Download main.go",
        errorNotice: "Fix syntax or Kamus errors first to generate valid Go code.",
        emptyNotice: "Write a valid pseudocode program to preview its Go transpilation.",
      },
    },
    trace: {
      title: "Execution Trace Table",
      controls: {
        play: "Play",
        pause: "Pause",
        firstStep: "First Step",
        prevStep: "Previous Step",
        nextStep: "Next Step",
        lastStep: "Last Step",
        speed: "Speed",
        reset: "Reset",
      },
      badges: {
        step: "Step",
        of: "of",
        line: "Line",
        loopIter: "Iteration",
        kamusVars: "Kamus Variables",
        uninitialized: "(uninitialized)",
        changed: "Changed",
        truncated: "Trace was truncated at the maximum recording limit to keep the browser responsive.",
      },
      columns: {
        step: "#",
        line: "Line",
        action: "Explanation",
        output: "Output",
      },
      actions: {
        exportCsv: "Export CSV",
        copyCsv: "Copy CSV",
      },
      emptyTitle: "No trace recorded yet",
      emptyDesc: "Run a program or test case to inspect variable state transitions line by line.",
    },
    docs: {
      title: "PseudoComp Reference & Cheatsheet",
      subtitle:
        "Quick reference for official syntax, operator precedence, Kamus rules, Go parity, and flash quiz.",
      searchPlaceholder: "Search keywords, operators, or rules...",
      tabs: {
        cheatsheet: "Cheatsheet",
        spec: "Specification",
        operators: "Operators",
        goParity: "Go Parity",
        flashQuiz: "Flash Quiz",
      },
      sections: {
        structure: "Program & Kamus Structure",
        dataTypes: "Data Types & Constants",
        precedence: "Operator Precedence (9 Levels)",
        controlFlow: "Conditionals & Loops",
        ioRules: "Input & Output Rules",
        structCopy: "Type Alias & Struct Deep-Copy",
        commonMistakes: "Common Pitfalls",
      },
      flashQuiz: {
        title: "PseudoComp Concept Flash Quiz",
        subtitle: "Test your sharpness on Kamus declarations, div/mod operators, and runtime rules.",
        start: "Start Flash Quiz",
        questionProgress: "Question",
        scoreLabel: "Score",
        bestScoreLabel: "Last Score",
        nextQuestion: "Next Question",
        finishQuiz: "See Final Score",
        retakeQuiz: "Retake Quiz",
        explanationLabel: "Explanation",
      },
    },
    mathSyntax: {
      title: "Math Syntax",
      algorithmTrack: "Algorithm",
      trackSwitchLabel: "Choose a practice track",
      subtitle: "Practise typing maths answers in STACK syntax, from multiplication to integrals.",
      openGuide: "Syntax guide",
      minutes: "min",
      exercise: {
        progressLabel: "Exercises in this set",
        exerciseLabel: "Exercise",
        kinds: {
          type: "Type the formula",
          fix: "Fix the answer",
          solve: "Solve",
        },
        star: "Star this exercise",
        brokenLabel: "Answer to fix",
        editBroken: "Copy into the answer box",
        targetLabel: "Intended formula",
        questionLabel: "Question",
        answerLabel: "Your answer",
        placeholder: "Type in STACK syntax",
        previewLabel: "Your answer is read as",
        previewEmpty: "The preview appears once you start typing.",
        previewPending: "Not complete yet, keep typing.",
        variablesLabel: "Variables found:",
        noVariables: "none",
        check: "Check",
        hint: "Hint",
        showAnswer: "Show answer",
        modelAnswer: "Model answer",
        showAnswerNote: "This does not count as solved. Type the answer yourself to solve it.",
        nextSet: "Next set",
        backToSets: "Back to all sets",
      },
      timer: {
        label: "Timer",
        remaining: "Time left",
        offer: "Want to practise against the clock",
        optional: "It is optional.",
        start: "Start timer",
        stop: "Finish",
        restart: "Restart timer",
        timeUp: "Time is up.",
        stopped: "Timer stopped.",
        allSolved: "Every exercise solved!",
        correct: "correct",
        seeSummary: "See the summary",
        summaryTitle: "Timed practice summary",
        timeUsed: "time used",
        keepGoing: "You can still carry on with the rest.",
        itemSolved: "Correct",
        itemOpen: "Not yet",
      },
      docs: {
        tab: "Math Syntax",
        title: "Math Syntax Guide",
        subtitle: "How to type maths answers in STACK syntax, and how each one is read.",
        practiceCta: "Start practising",
        contents: "Contents",
        avoid: "Avoid",
        officialIntro: "Want to read more?",
        officialLink: "Official STACK guide",
        newTab: "opens in a new tab",
      },
    },
    commandPalette: {
      placeholder: "Type a command, problem title, topic, or example...",
      empty: "No matching results found.",
      groups: {
        pages: "Pages",
        problems: "Practice Problems",
        courses: "Courses",
        examples: "Sandbox Examples",
        actions: "Quick Actions",
      },
      actions: {
        toggleTheme: "Toggle Light / Dark Theme",
        toggleLocale: "Switch Language (ID / EN)",
        openSettings: "Open Quick Settings",
        randomProblem: "Open Random Practice Problem",
        openSandbox: "Open Sandbox IDE",
      },
      footer: {
        navigate: "Navigate",
        select: "Select",
        close: "Close",
      },
    },
    settings: {
      title: "Quick Settings",
      subtitle: "Customize interface appearance, pseudocode editor behavior, and local progress storage.",
      sections: {
        appearance: "Appearance",
        language: "Interface Language",
        editor: "Code Editor",
        storage: "Local Progress & Data",
      },
      theme: {
        label: "Theme Mode",
        light: "Light",
        dark: "Dark",
        system: "System",
      },
      language: {
        label: "UI Language",
        indonesian: "Indonesia (ID)",
        english: "English (EN)",
        contentLanguageNote:
          "All UI text, problems, courses, and docs switch to your selected language. Pseudocode keywords (program, kamus, algoritma) follow the PseudoComp syntax standard.",
      },
      editor: {
        fontSize: "Code Font Size",
        tabSize: "Tab Width (spaces)",
        insertSpaces: "Insert Spaces for Tab",
        intellisense: "Enable IntelliSense",
        autoCloseBlocks: "Auto-Close Blocks (endif/endfor)",
        autoCloseBrackets: "Auto-Close Brackets & Quotes",
        indentRainbow: "Indent Rainbow Highlighting",
        rainbowStyle: "Indent Rainbow Style",
        keySound: "Mechanical Key Sounds",
        resetEditor: "Reset Editor Settings",
      },
      storage: {
        usageLabel: "Storage Used",
        localNotice: "All progress, code drafts, and submission history stay 100% local in this browser.",
        exportButton: "Export Progress (JSON)",
        importButton: "Import Progress (JSON)",
        importSuccess: "Progress data imported successfully.",
        importInvalid: "Import failed: invalid JSON progress file.",
        resetButton: "Reset All Progress",
        resetConfirmTitle: "Clear all local progress?",
        resetConfirmDesc:
          "This clears your solved problems, stars, code drafts, submission history, and daily streak from this browser.",
        resetConfirmAction: "Yes, Reset Progress",
      },
    },
  },
};
