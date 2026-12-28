package com.eunock.smsreader

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.provider.Telephony
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Locale

class SmsPermissionException : CodedException("L'autorisation de lire les SMS n'est pas accordée.")

class SmsInboxException : CodedException("La boîte de réception des SMS est inaccessible.")

/**
 * Lecture seule de la boîte de réception. Le filtre par expéditeur s'applique
 * ici : les messages personnels n'atteignent jamais le code JavaScript.
 */
class SmsReaderModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SmsReader")

    // `senders` : noms déjà normalisés (voir normalizeSender). `since` : date minimale, en millisecondes.
    AsyncFunction("listInboxAsync") { senders: List<String>, since: Double, limit: Int ->
      if (context.checkSelfPermission(Manifest.permission.READ_SMS) != PackageManager.PERMISSION_GRANTED) {
        throw SmsPermissionException()
      }
      readInbox(senders.toSet(), since.toLong(), limit)
    }
  }

  private fun readInbox(senders: Set<String>, since: Long, limit: Int): List<Map<String, Any>> {
    val columns = arrayOf(Telephony.Sms.ADDRESS, Telephony.Sms.BODY, Telephony.Sms.DATE)
    val cursor = context.contentResolver.query(
      Telephony.Sms.Inbox.CONTENT_URI,
      columns,
      "${Telephony.Sms.DATE} >= ?",
      arrayOf(since.toString()),
      "${Telephony.Sms.DATE} DESC"
    ) ?: throw SmsInboxException()

    val messages = mutableListOf<Map<String, Any>>()
    cursor.use {
      while (messages.size < limit && it.moveToNext()) {
        val address = it.getString(0) ?: continue
        if (normalizeSender(address) !in senders) continue
        messages += mapOf(
          "address" to address,
          "body" to (it.getString(1) ?: ""),
          // Double : le type numérique de JavaScript
          "date" to it.getLong(2).toDouble()
        )
      }
    }
    return messages
  }

  /** Même règle que normalizeSender dans src/constants/operators. */
  private fun normalizeSender(address: String): String =
    address.uppercase(Locale.ROOT).filter { it in 'A'..'Z' || it in '0'..'9' }
}
